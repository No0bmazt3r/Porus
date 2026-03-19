import type { IPublishStrategy, PublishContext } from '../../interfaces/publish.interfaces.js'
import { InstagramClient } from '../../modules/instagram/instagram.client.js'
import { InstagramRepository } from '../../modules/instagram/instagram.repository.js'
import { InstagramService } from '../../modules/instagram/instagram.service.js'

export class InstagramPublishStrategy implements IPublishStrategy {
  private readonly service: InstagramService

  constructor() {
    this.service = new InstagramService(new InstagramRepository(), new InstagramClient())
  }

  async publish(context: PublishContext): Promise<string> {
    if (context.mediaUrls && context.mediaUrls.length > 1) {
      const items = context.mediaUrls.map((url, index) => {
        const mimeType = context.mimeTypes?.[index] ?? context.mimeType
        return {
          mediaUrl: url,
          mediaType: mimeType.startsWith('video/') ? 'VIDEO' : 'IMAGE',
        } as const
      })

      const result = await this.service.postCarousel({
        userId: context.userId,
        igUserId: context.igUserId,
        items,
        caption: context.caption,
      })

      return result.mediaId
    }

    if (context.mimeType.startsWith('video/')) {
      const result = await this.service.postVideo({
        userId: context.userId,
        igUserId: context.igUserId,
        videoUrl: context.mediaUrl,
        caption: context.caption,
        mediaType: 'VIDEO',
      })

      return result.mediaId
    }

    const result = await this.service.postImage({
      userId: context.userId,
      igUserId: context.igUserId,
      imageUrl: context.mediaUrl,
      caption: context.caption,
    })

    return result.mediaId
  }
}
