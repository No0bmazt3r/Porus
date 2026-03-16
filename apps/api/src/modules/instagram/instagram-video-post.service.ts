import { parseInstagramError } from './instagram.error.js'
import { InstagramClient } from './instagram.client.js'
import { InstagramMediaPollingService, longRunningMediaPollingOptions } from './instagram-media-polling.service.js'
import { InstagramRepository } from './instagram.repository.js'
import { type PostVideoInput } from './instagram.types.js'
import { resolveAccessContext } from './instagram-access.js'

export class InstagramVideoPostService {
  constructor(
    private readonly repository: InstagramRepository,
    private readonly client: InstagramClient,
    private readonly mediaPollingService: InstagramMediaPollingService
  ) {}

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

      await this.mediaPollingService.waitForContainer(
        container.id,
        accessToken,
        longRunningMediaPollingOptions
      )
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
}