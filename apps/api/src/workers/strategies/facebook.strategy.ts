import type { IPublishStrategy, PublishContext } from '../../interfaces/publish.interfaces.js'
import { FacebookClient } from '../../modules/facebook/facebook.client.js'
import { FacebookRepository } from '../../modules/facebook/facebook.repository.js'
import { FacebookService } from '../../modules/facebook/facebook.service.js'

export class FacebookPublishStrategy implements IPublishStrategy {
  private readonly service: FacebookService

  constructor() {
    this.service = new FacebookService(new FacebookRepository(), new FacebookClient())
  }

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
