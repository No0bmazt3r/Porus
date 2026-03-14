import { randomUUID } from 'node:crypto'
import { env } from '../../shared/env.js'
import { decryptToken, encryptToken } from '../../shared/security/token-cipher.js'
import { parseInstagramError } from './instagram.error.js'
import { InstagramClient } from './instagram.client.js'
import { InstagramRepository } from './instagram.repository.js'
import {
  type OauthState,
  type PostCarouselInput,
  type PostImageInput,
  type PostVideoInput,
  type SchedulePostInput,
} from './instagram.types.js'

const appPublicUrl = (env.API_PUBLIC_URL ?? `http://localhost:${env.PORT}`).replace(
  /\/$/,
  ''
)

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export class InstagramService {
  constructor(
    private readonly repository: InstagramRepository,
    private readonly client: InstagramClient
  ) {}

  createAuthUrl(userId: string, redirectTo?: string) {
    const statePayload: OauthState = {
      userId,
      nonce: randomUUID(),
      ...(redirectTo ? { redirectTo } : {}),
    }

    const state = Buffer.from(JSON.stringify(statePayload), 'utf8').toString('base64url')
    return this.client.buildAuthUrl(state)
  }

  async handleCallback(code: string, encodedState: string) {
    const state = JSON.parse(
      Buffer.from(encodedState, 'base64url').toString('utf8')
    ) as OauthState

    console.info('[instagram] handleCallback start', {
      userId: state.userId,
      hasRedirectTo: Boolean(state.redirectTo),
    })

    const shortToken = await this.client.exchangeCodeForShortLivedToken(code)
    const longToken = await this.client.exchangeForLongLivedToken(shortToken.access_token)

    const pages = await this.client.listFacebookPages(longToken.access_token)
    console.info('[instagram] pages fetched', {
      userId: state.userId,
      totalPages: pages.length,
      pages: pages.map((page) => ({ id: page.id, name: page.name })),
    })

    const savedConnections: Array<{ igUserId: string; pageId: string; pageName: string }> = []

    for (const page of pages) {
      console.info('[instagram] inspecting page', {
        userId: state.userId,
        pageId: page.id,
        pageName: page.name,
      })

      const instagramAccount = await this.client.getInstagramBusinessAccount(
        page.id,
        page.access_token
      )

      if (!instagramAccount?.id) {
        console.warn('[instagram] no instagram_business_account on page', {
          userId: state.userId,
          pageId: page.id,
          pageName: page.name,
        })
        continue
      }

      console.info('[instagram] found instagram_business_account', {
        userId: state.userId,
        pageId: page.id,
        pageName: page.name,
        igUserId: instagramAccount.id,
      })

      const profile = await this.client.getIgProfile(
        instagramAccount.id,
        page.access_token
      )

      await this.repository.upsertConnection({
        userId: state.userId,
        igUserId: instagramAccount.id,
        pageId: page.id,
        pageName: page.name,
        encryptedToken: encryptToken(page.access_token),
        tokenType: 'PAGE',
        tokenExpiresAt: null,
        username: profile.username,
        name: profile.name,
        followersCount: profile.followers_count,
      })

      savedConnections.push({
        igUserId: instagramAccount.id,
        pageId: page.id,
        pageName: page.name,
      })

      console.info('[instagram] connection saved', {
        userId: state.userId,
        pageId: page.id,
        pageName: page.name,
        igUserId: instagramAccount.id,
        username: profile.username ?? null,
      })
    }

    console.info('[instagram] handleCallback complete', {
      userId: state.userId,
      savedConnections: savedConnections.length,
    })

    return {
      userId: state.userId,
      connected: savedConnections.length > 0,
      connections: savedConnections,
      redirectTo: state.redirectTo ?? '/settings/integrations',
    }
  }

  private async getAccessToken(userId: string, igUserId: string) {
    const connection = await this.repository.getConnection(userId, igUserId)
    if (!connection) {
      throw new Error('Instagram connection not found for this user')
    }

    return {
      connection,
      accessToken: decryptToken(connection.encryptedToken),
    }
  }

  private async waitForContainer(containerId: string, accessToken: string, maxAttempts = 30, intervalMs = 5000) {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const status = await this.client.getContainerStatus(containerId, accessToken)

      if (status.status_code === 'FINISHED') return
      if (status.status_code === 'ERROR' || status.status_code === 'EXPIRED') {
        throw new Error(`Instagram media container failed: ${containerId}`)
      }

      await sleep(intervalMs)
    }

    throw new Error(`Instagram media container timeout: ${containerId}`)
  }

  async postImage(input: PostImageInput) {
    try {
      const { connection, accessToken } = await this.getAccessToken(input.userId, input.igUserId)

      const container = await this.client.createMediaContainer(input.igUserId, {
        image_url: input.imageUrl,
        caption: input.caption,
        ...(input.locationId ? { location_id: input.locationId } : {}),
        access_token: accessToken,
      })

      await this.waitForContainer(container.id, accessToken, 10, 5000)
      const published = await this.client.publishMedia(input.igUserId, container.id, accessToken)
      const mediaDetails = await this.client.getMediaDetails(published.id, accessToken)

      await this.repository.createPostRecord({
        connectionId: connection.id,
        caption: input.caption,
        mediaUrls: [input.imageUrl],
        mediaType: 'IMAGE',
        status: 'POSTED',
        instagramMediaId: published.id,
        instagramPermalink: mediaDetails.permalink,
        postedAt: new Date(),
      })

      return {
        mediaId: published.id,
        permalink: mediaDetails.permalink,
      }
    } catch (error) {
      throw new Error(parseInstagramError(error))
    }
  }

  async postVideo(input: PostVideoInput) {
    try {
      const { connection, accessToken } = await this.getAccessToken(input.userId, input.igUserId)

      const container = await this.client.createMediaContainer(input.igUserId, {
        media_type: input.mediaType,
        video_url: input.videoUrl,
        caption: input.caption,
        ...(input.thumbOffset !== undefined ? { thumb_offset: input.thumbOffset } : {}),
        ...(input.mediaType === 'REELS' && input.shareToFeed !== undefined
          ? { share_to_feed: input.shareToFeed }
          : {}),
        access_token: accessToken,
      })

      await this.waitForContainer(container.id, accessToken, 30, 10000)
      const published = await this.client.publishMedia(input.igUserId, container.id, accessToken)
      const mediaDetails = await this.client.getMediaDetails(published.id, accessToken)

      await this.repository.createPostRecord({
        connectionId: connection.id,
        caption: input.caption,
        mediaUrls: [input.videoUrl],
        mediaType: input.mediaType,
        status: 'POSTED',
        instagramMediaId: published.id,
        instagramPermalink: mediaDetails.permalink,
        postedAt: new Date(),
      })

      return {
        mediaId: published.id,
        permalink: mediaDetails.permalink,
      }
    } catch (error) {
      throw new Error(parseInstagramError(error))
    }
  }

  async postCarousel(input: PostCarouselInput) {
    try {
      const { connection, accessToken } = await this.getAccessToken(input.userId, input.igUserId)
      const childIds: string[] = []

      for (const item of input.items) {
        const child = await this.client.createMediaContainer(input.igUserId, {
          is_carousel_item: true,
          ...(item.type === 'IMAGE'
            ? { image_url: item.url }
            : { media_type: 'VIDEO', video_url: item.url }),
          access_token: accessToken,
        })

        childIds.push(child.id)
      }

      await Promise.all(childIds.map((id) => this.waitForContainer(id, accessToken, 20, 5000)))

      const parent = await this.client.createMediaContainer(input.igUserId, {
        media_type: 'CAROUSEL',
        children: childIds.join(','),
        caption: input.caption,
        access_token: accessToken,
      })

      const published = await this.client.publishMedia(input.igUserId, parent.id, accessToken)
      const mediaDetails = await this.client.getMediaDetails(published.id, accessToken)

      await this.repository.createPostRecord({
        connectionId: connection.id,
        caption: input.caption,
        mediaUrls: input.items.map((item) => item.url),
        mediaType: 'CAROUSEL_ALBUM',
        status: 'POSTED',
        instagramMediaId: published.id,
        instagramPermalink: mediaDetails.permalink,
        postedAt: new Date(),
      })

      return {
        mediaId: published.id,
        permalink: mediaDetails.permalink,
      }
    } catch (error) {
      throw new Error(parseInstagramError(error))
    }
  }

  async schedulePost(input: SchedulePostInput) {
    const scheduledAt = new Date(input.scheduledAt)
    const now = Date.now()
    const minTime = now + 10 * 60 * 1000
    const maxTime = now + 75 * 24 * 60 * 60 * 1000

    if (scheduledAt.getTime() < minTime || scheduledAt.getTime() > maxTime) {
      throw new Error('Scheduled time must be 10 minutes to 75 days in the future')
    }

    try {
      const { connection, accessToken } = await this.getAccessToken(input.userId, input.igUserId)
      const scheduledTimestamp = Math.floor(scheduledAt.getTime() / 1000)

      const container = await this.client.createMediaContainer(input.igUserId, {
        ...(input.imageUrl ? { image_url: input.imageUrl } : {}),
        ...(input.videoUrl ? { video_url: input.videoUrl, media_type: input.mediaType } : {}),
        caption: input.caption,
        publish_time: scheduledTimestamp,
        access_token: accessToken,
      })

      await this.waitForContainer(container.id, accessToken, 30, 5000)
      const published = await this.client.publishMedia(
        input.igUserId,
        container.id,
        accessToken,
        scheduledTimestamp
      )

      await this.repository.createPostRecord({
        connectionId: connection.id,
        caption: input.caption,
        mediaUrls: [input.imageUrl ?? input.videoUrl ?? ''],
        mediaType: input.mediaType,
        status: 'SCHEDULED',
        instagramMediaId: published.id,
        scheduledAt,
      })

      return {
        mediaId: published.id,
        scheduledAt: scheduledAt.toISOString(),
      }
    } catch (error) {
      throw new Error(parseInstagramError(error))
    }
  }

  private getMetricsByMediaType(mediaType: string) {
    if (mediaType === 'REELS') {
      return 'plays,reach,likes,comments,shares,saved,total_interactions'
    }

    if (mediaType === 'VIDEO') {
      return 'impressions,reach,saved,shares,video_views'
    }

    return 'impressions,reach,engagement,saved,shares'
  }

  async getPostInsights(userId: string, igUserId: string, mediaId: string, mediaType = 'IMAGE') {
    try {
      const { connection, accessToken } = await this.getAccessToken(userId, igUserId)
      const insights = await this.client.getPostInsights(
        mediaId,
        accessToken,
        this.getMetricsByMediaType(mediaType)
      )
      const media = await this.client.getMediaDetails(mediaId, accessToken)

      const getMetric = (metricName: string) =>
        insights.data.find((item) => item.name === metricName)?.values?.[0]?.value ?? 0

      const payload = {
        mediaId,
        impressions: getMetric('impressions'),
        reach: getMetric('reach'),
        engagement: getMetric('engagement'),
        saved: getMetric('saved'),
        shares: getMetric('shares'),
        likeCount: media.like_count ?? 0,
        commentCount: media.comments_count ?? 0,
        videoViews: mediaType === 'REELS' ? getMetric('plays') : getMetric('video_views'),
      }

      await this.repository.createInsightSnapshot({
        connectionId: connection.id,
        mediaId,
        scope: 'post',
        payload,
      })

      return payload
    } catch (error) {
      throw new Error(parseInstagramError(error))
    }
  }

  async getAccountInsights(
    userId: string,
    igUserId: string,
    period: 'day' | 'week' | 'days_28' | 'month' | 'lifetime',
    since?: string,
    until?: string
  ) {
    try {
      const { connection, accessToken } = await this.getAccessToken(userId, igUserId)

      const response = await this.client.getAccountInsights(
        igUserId,
        accessToken,
        'impressions,reach,profile_views',
        period,
        since ? Math.floor(new Date(since).getTime() / 1000) : undefined,
        until ? Math.floor(new Date(until).getTime() / 1000) : undefined
      )

      const getMetricValues = (name: string) =>
        response.data.find((item) => item.name === name)?.values ?? []

      const impressions = getMetricValues('impressions')
      const payload = {
        period,
        dates: impressions.map((item) => item.end_time ?? ''),
        impressions: impressions.map((item) => item.value),
        reach: getMetricValues('reach').map((item) => item.value),
        profileViews: getMetricValues('profile_views').map((item) => item.value),
      }

      await this.repository.createInsightSnapshot({
        connectionId: connection.id,
        scope: 'account',
        payload,
      })

      return payload
    } catch (error) {
      throw new Error(parseInstagramError(error))
    }
  }

  async getFollowerStats(userId: string, igUserId: string) {
    try {
      const { connection, accessToken } = await this.getAccessToken(userId, igUserId)

      const profile = await this.client.getIgProfile(igUserId, accessToken)
      const growth = await this.client.getAccountInsights(
        igUserId,
        accessToken,
        'follower_count',
        'day',
        Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000)
      )

      const demographics = await this.client.getAccountInsights(
        igUserId,
        accessToken,
        'audience_city,audience_country,audience_gender_age',
        'lifetime'
      )

      const getDemo = (metricName: string) =>
        demographics.data.find((item) => item.name === metricName)?.values?.[0]?.value ?? {}

      const cityData = getDemo('audience_city') as Record<string, number>
      const countryData = getDemo('audience_country') as Record<string, number>
      const genderAgeData = getDemo('audience_gender_age') as Record<string, number>

      const ageRanges: Record<string, number> = {}
      let maleTotal = 0
      let femaleTotal = 0
      let unknownTotal = 0

      for (const [key, value] of Object.entries(genderAgeData)) {
        const [gender, ageRange] = key.split('.')
        if (!ageRange) continue

        ageRanges[ageRange] = (ageRanges[ageRange] ?? 0) + value
        if (gender === 'M') maleTotal += value
        else if (gender === 'F') femaleTotal += value
        else unknownTotal += value
      }

      const followerValues =
        growth.data.find((item) => item.name === 'follower_count')?.values ?? []

      const payload = {
        currentCount: profile.followers_count ?? 0,
        followerGrowth: followerValues.map((item) => ({
          date: item.end_time ?? '',
          newFollowers: item.value,
        })),
        audienceByCity: Object.entries(cityData).map(([city, value]) => ({ city, value })),
        audienceByCountry: Object.entries(countryData).map(([country, value]) => ({ country, value })),
        audienceByAge: Object.entries(ageRanges).map(([range, value]) => ({ range, value })),
        audienceByGender: { M: maleTotal, F: femaleTotal, U: unknownTotal },
      }

      await this.repository.createInsightSnapshot({
        connectionId: connection.id,
        scope: 'followers',
        payload,
      })

      return payload
    } catch (error) {
      throw new Error(parseInstagramError(error))
    }
  }

  async refreshToken(userId: string, igUserId: string) {
    try {
      const { accessToken } = await this.getAccessToken(userId, igUserId)
      const refreshed = await this.client.refreshLongLivedToken(accessToken)

      const tokenExpiresAt = new Date(Date.now() + refreshed.expires_in * 1000)

      await this.repository.updateConnectionToken({
        userId,
        igUserId,
        encryptedToken: encryptToken(refreshed.access_token),
        tokenExpiresAt,
        status: 'CONNECTED',
      })

      return {
        userId,
        igUserId,
        tokenExpiresAt: tokenExpiresAt.toISOString(),
      }
    } catch (error) {
      throw new Error(parseInstagramError(error))
    }
  }

  async listConnections(userId: string) {
    const connections = await this.repository.listConnections(userId)

    return connections.map((connection) => ({
      id: connection.id,
      userId: connection.userId,
      igUserId: connection.igUserId,
      pageId: connection.pageId,
      pageName: connection.pageName,
      username: connection.username,
      name: connection.name,
      followersCount: connection.followersCount,
      status: connection.status,
      connectedAt: connection.connectedAt.toISOString(),
      updatedAt: connection.updatedAt.toISOString(),
      reconnectUrl: `${appPublicUrl}/v1/integrations/instagram/auth-url?userId=${encodeURIComponent(
        connection.userId
      )}`,
    }))
  }
}
