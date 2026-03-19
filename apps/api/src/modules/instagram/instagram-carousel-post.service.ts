import { parseInstagramError } from './instagram.error.js'
import { InstagramClient } from './instagram.client.js'
import { InstagramMediaPollingService, carouselMediaPollingOptions } from './instagram-media-polling.service.js'
import { InstagramRepository } from './instagram.repository.js'
import { type PostCarouselInput } from './instagram.types.js'
import { resolveAccessContext } from './instagram-access.js'

export class InstagramCarouselPostService {
  constructor(
    private readonly repository: InstagramRepository,
    private readonly client: InstagramClient,
    private readonly mediaPollingService: InstagramMediaPollingService
  ) {}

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

      await Promise.all(
        childIds.map((id) =>
          this.mediaPollingService.waitForContainer(id, accessToken, carouselMediaPollingOptions)
        )
      )

      const parent = await this.client.createMediaContainer(connection.igUserId, {
        media_type: 'CAROUSEL',
        children: childIds.join(','),
        caption: input.caption,
        access_token: accessToken,
      })

      // Wait for parent container to be ready (especially important if it contains videos)
      await this.mediaPollingService.waitForContainer(
        parent.id,
        accessToken,
        carouselMediaPollingOptions
      )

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
}