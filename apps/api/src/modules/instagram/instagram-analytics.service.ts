import { env } from '../../shared/env.js'
import { encryptToken } from '../../shared/security/token-cipher.js'
import { parseInstagramError } from './instagram.error.js'
import { InstagramClient } from './instagram.client.js'
import { InstagramRepository } from './instagram.repository.js'
import { resolveAccessContext } from './instagram-access.js'

const appPublicUrl = (env.API_PUBLIC_URL ?? `http://localhost:${env.PORT}`).replace(
  /\/$/,
  ''
)

export class InstagramAnalyticsService {
  constructor(
    private readonly repository: InstagramRepository,
    private readonly client: InstagramClient
  ) {}

  private getMetricsByMediaType(mediaType: string) {
    if (mediaType === 'REELS') {
      return 'plays,reach,likes,comments,shares,saved,total_interactions'
    }

    if (mediaType === 'VIDEO') {
      return 'impressions,reach,saved,shares,video_views'
    }

    return 'impressions,reach,engagement,saved,shares'
  }

  private readMetricValues(response: Awaited<ReturnType<InstagramClient['getAccountInsights']>>, name: string) {
    return response.data.find((item) => item.name === name)?.values ?? []
  }

  private readBreakdownMap(
    response: Awaited<ReturnType<InstagramClient['getAccountInsights']>>,
    name: string,
    expectedDimension: string
  ) {
    const item = response.data.find((entry) => entry.name === name)
    const fallbackValue = item?.values?.[0]?.value

    if (fallbackValue && typeof fallbackValue === 'object' && !Array.isArray(fallbackValue)) {
      return fallbackValue as Record<string, number>
    }

    const breakdown = item?.total_value?.breakdowns?.find((entry) =>
      entry.dimension_keys?.includes(expectedDimension)
    )

    if (!breakdown?.results) {
      return {}
    }

    return Object.fromEntries(
      breakdown.results
        .map((entry) => {
          const key = entry.dimension_values?.[0]
          const value = entry.value

          if (!key || typeof value !== 'number') {
            return null
          }

          return [key, value] as const
        })
        .filter((entry): entry is readonly [string, number] => entry !== null)
    )
  }

  async getPostInsights(userId: string, igUserId: string | undefined, mediaId: string, mediaType = 'IMAGE') {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        userId,
        igUserId
      )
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
    igUserId: string | undefined,
    period: 'day' | 'week' | 'days_28' | 'month' | 'lifetime',
    since?: string,
    until?: string
  ) {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        userId,
        igUserId
      )

      const response = await this.client.getAccountInsights(
        connection.igUserId,
        accessToken,
        'impressions,reach,profile_views',
        period,
        since ? Math.floor(new Date(since).getTime() / 1000) : undefined,
        until ? Math.floor(new Date(until).getTime() / 1000) : undefined
      )

      const impressions = this.readMetricValues(response, 'impressions')
      const payload = {
        period,
        dates: impressions.map((item) => item.end_time ?? ''),
        impressions: impressions.map((item) => Number(item.value ?? 0)),
        reach: this.readMetricValues(response, 'reach').map((item) => Number(item.value ?? 0)),
        profileViews: this.readMetricValues(response, 'profile_views').map((item) => Number(item.value ?? 0)),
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

  async getFollowerStats(userId: string, igUserId?: string) {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        userId,
        igUserId
      )

      const profile = await this.client.getIgProfile(connection.igUserId, accessToken)
      const growth = await this.client.getAccountInsights(
        connection.igUserId,
        accessToken,
        'follower_count',
        'day',
        Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000)
      )

      let cityData: Record<string, number> = {}
      let countryData: Record<string, number> = {}
      let genderAgeData: Record<string, number> = {}

      try {
        const demographics = await this.client.getAccountInsights(
          connection.igUserId,
          accessToken,
          'follower_demographics',
          'lifetime'
        )

        cityData = this.readBreakdownMap(demographics, 'follower_demographics', 'city')
        countryData = this.readBreakdownMap(demographics, 'follower_demographics', 'country')
        genderAgeData = this.readBreakdownMap(demographics, 'follower_demographics', 'gender_age')
      } catch (error) {
        console.warn('[instagram] follower demographics unavailable', {
          userId,
          igUserId: connection.igUserId,
          reason: parseInstagramError(error),
        })
      }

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
        this.readMetricValues(growth, 'follower_count')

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

  async refreshToken(userId: string, igUserId?: string) {
    try {
      const { connection, accessToken } = await resolveAccessContext(this.repository, userId, igUserId)
      const refreshed = await this.client.refreshLongLivedToken(accessToken)

      const tokenExpiresAt = new Date(Date.now() + refreshed.expires_in * 1000)

      await this.repository.updateConnectionToken({
        userId,
        igUserId: connection.igUserId,
        encryptedToken: encryptToken(refreshed.access_token),
        tokenExpiresAt,
        status: 'CONNECTED',
      })

      return {
        userId,
        igUserId: connection.igUserId,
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
      isPrimary: connection.isPrimary,
      status: connection.status,
      connectedAt: connection.connectedAt.toISOString(),
      updatedAt: connection.updatedAt.toISOString(),
      reconnectUrl: `${appPublicUrl}/v1/integrations/instagram/auth-url?userId=${encodeURIComponent(
        connection.userId
      )}`,
    }))
  }

  async disconnectConnection(userId: string, igUserId: string) {
    await this.repository.disconnectConnection(userId, igUserId)

    return {
      userId,
      igUserId,
      status: 'DISCONNECTED' as const,
    }
  }

  async setPrimaryConnection(userId: string, igUserId: string) {
    const connection = await this.repository.setPrimaryConnection(userId, igUserId)

    return {
      userId,
      igUserId,
      isPrimary: connection.isPrimary,
      status: connection.status,
    }
  }
}
