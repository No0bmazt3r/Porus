import { parseInstagramError } from './instagram.error.js'
import { InstagramClient } from './instagram.client.js'
import { InstagramRepository } from './instagram.repository.js'
import {
  type PostCarouselInput,
  type PostImageInput,
  type PostVideoInput,
  type SchedulePostInput,
} from './instagram.types.js'
import { resolveAccessContext } from './instagram-access.js'

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export class InstagramPublishingService {
  constructor(
    private readonly repository: InstagramRepository,
    private readonly client: InstagramClient
  ) {}

  private async waitForContainer(
    containerId: string,
    accessToken: string,
    maxAttempts = 30,
    intervalMs = 5000
  ) {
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
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        input.userId,
        input.igUserId
      )

      const container = await this.client.createMediaContainer(connection.igUserId, {
        image_url: input.imageUrl,
        caption: input.caption,
        ...(input.locationId ? { location_id: input.locationId } : {}),
        access_token: accessToken,
      })

      await this.waitForContainer(container.id, accessToken, 10, 5000)
      const published = await this.client.publishMedia(connection.igUserId, container.id, accessToken)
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
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        input.userId,
        input.igUserId
      )

      const container = await this.client.createMediaContainer(connection.igUserId, {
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
      const published = await this.client.publishMedia(connection.igUserId, container.id, accessToken)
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
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        input.userId,
        input.igUserId
      )
      const childIds: string[] = []

      for (const item of input.items) {
        const child = await this.client.createMediaContainer(connection.igUserId, {
          is_carousel_item: true,
          ...(item.type === 'IMAGE'
            ? { image_url: item.url }
            : { media_type: 'VIDEO', video_url: item.url }),
          access_token: accessToken,
        })

        childIds.push(child.id)
      }

      await Promise.all(childIds.map((id) => this.waitForContainer(id, accessToken, 20, 5000)))

      const parent = await this.client.createMediaContainer(connection.igUserId, {
        media_type: 'CAROUSEL',
        children: childIds.join(','),
        caption: input.caption,
        access_token: accessToken,
      })

      const published = await this.client.publishMedia(connection.igUserId, parent.id, accessToken)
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
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        input.userId,
        input.igUserId
      )
      const scheduledTimestamp = Math.floor(scheduledAt.getTime() / 1000)

      const container = await this.client.createMediaContainer(connection.igUserId, {
        ...(input.imageUrl ? { image_url: input.imageUrl } : {}),
        ...(input.videoUrl ? { video_url: input.videoUrl, media_type: input.mediaType } : {}),
        caption: input.caption,
        publish_time: scheduledTimestamp,
        access_token: accessToken,
      })

      await this.waitForContainer(container.id, accessToken, 30, 5000)
      const published = await this.client.publishMedia(
        connection.igUserId,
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
}
