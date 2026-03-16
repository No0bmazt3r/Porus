import { parseInstagramError } from './instagram.error.js'
import { InstagramClient } from './instagram.client.js'
import { InstagramMediaPollingService, longRunningMediaPollingOptions } from './instagram-media-polling.service.js'
import { InstagramRepository } from './instagram.repository.js'
import { type SchedulePostInput } from './instagram.types.js'
import { resolveAccessContext } from './instagram-access.js'

export class InstagramPostSchedulingService {
  constructor(
    private readonly repository: InstagramRepository,
    private readonly client: InstagramClient,
    private readonly mediaPollingService: InstagramMediaPollingService
  ) {}

  private validateScheduledAt(scheduledAt: Date) {
    const now = Date.now()
    const minTime = now + 10 * 60 * 1000
    const maxTime = now + 75 * 24 * 60 * 60 * 1000

    if (scheduledAt.getTime() < minTime || scheduledAt.getTime() > maxTime) {
      throw new Error('Scheduled time must be 10 minutes to 75 days in the future')
    }
  }

  async schedulePost(input: SchedulePostInput) {
    const scheduledAt = new Date(input.scheduledAt)
    this.validateScheduledAt(scheduledAt)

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

      await this.mediaPollingService.waitForContainer(
        container.id,
        accessToken,
        longRunningMediaPollingOptions
      )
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