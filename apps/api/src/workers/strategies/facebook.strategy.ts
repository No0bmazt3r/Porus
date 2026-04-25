import type { IPublishStrategy, PublishContext } from '../../interfaces/publish.interfaces.js'
import type { FacebookService } from '../../modules/facebook/facebook.service.js'

export class FacebookPublishStrategy implements IPublishStrategy {
  constructor(private readonly service: FacebookService) {}

  async publish(context: PublishContext): Promise<string> {
    const isImage = context.mimeType.startsWith('image/')
    if (isImage) {
      const result = await this.service.postImage({
        userId: context.userId,
        imageUrl: context.mediaUrl,
        message: context.caption,
      })
      return result.facebookUrl ?? result.facebookPostId
    }
    const result = await this.service.postText({
      userId: context.userId,
      message: context.caption,
    })
    return result.facebookUrl ?? result.facebookPostId
  }
}
