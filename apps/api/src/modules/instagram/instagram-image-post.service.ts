import { parseInstagramError } from './instagram.error.js'
import { InstagramClient } from './instagram.client.js'
import { imageMediaPollingOptions, InstagramMediaPollingService } from './instagram-media-polling.service.js'
import { InstagramRepository } from './instagram.repository.js'
import { type PostImageInput } from './instagram.types.js'
import { resolveAccessContext } from './instagram-access.js'

export class InstagramImagePostService {
  constructor(
    private readonly repository: InstagramRepository,
    private readonly client: InstagramClient,
    private readonly mediaPollingService: InstagramMediaPollingService
  ) {}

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

      await this.mediaPollingService.waitForContainer(
        container.id,
        accessToken,
        imageMediaPollingOptions
      )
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
}