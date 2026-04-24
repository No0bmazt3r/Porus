import { parseYoutubeError } from './youtube.error.js'
import { YoutubeClient } from './youtube.client.js'
import { YoutubeRepository } from './youtube.repository.js'
import { resolveAccessContext } from './youtube-access.js'
import {
  YOUTUBE_DAILY_QUOTA_CAP,
  YOUTUBE_QUOTA_COST,
} from './youtube-api.constants.js'
import type { PostVideoInput } from './youtube.types.js'

export class YoutubePublishingService {
  constructor(
    private readonly repository: YoutubeRepository,
    private readonly client: YoutubeClient
  ) {}

  async postVideo(input: PostVideoInput) {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        input.userId,
        input.youtubeChannelId
      )

      // Pre-flight quota check — abort if we'd blow the daily cap
      const used = await this.repository.getQuotaUsedToday()
      if (used + YOUTUBE_QUOTA_COST.videoInsert > YOUTUBE_DAILY_QUOTA_CAP) {
        throw new Error(
          `YouTube daily quota would be exceeded (${used}/${YOUTUBE_DAILY_QUOTA_CAP} used; need ${YOUTUBE_QUOTA_COST.videoInsert} for upload). Try again tomorrow.`
        )
      }

      const result = await this.client.uploadVideo({
        accessToken,
        title: input.title,
        description: input.description,
        tags: input.tags,
        privacyStatus: input.privacyStatus,
        videoUrl: input.videoUrl,
      })

      await this.repository.recordQuotaUsage(YOUTUBE_QUOTA_COST.videoInsert)

      const record = await this.repository.createPostRecord({
        connectionId: connection.id,
        title: input.title,
        caption: input.description,
        mediaUrls: [input.videoUrl],
        tags: input.tags,
        privacyStatus: input.privacyStatus,
        status: 'POSTED',
        videoId: result.id,
        videoUrl: `https://www.youtube.com/watch?v=${result.id}`,
        postedAt: new Date(),
      })

      return { postId: record.id, videoId: result.id, videoUrl: record.videoUrl }
    } catch (error) {
      throw new Error(parseYoutubeError(error))
    }
  }
}
