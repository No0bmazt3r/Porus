import type { IPublishStrategy, PublishContext } from '../../interfaces/publish.interfaces.js'
import { BlueskyClient } from '../../modules/bluesky/bluesky.client.js'
import { BlueskyRepository } from '../../modules/bluesky/bluesky.repository.js'
import { BlueskyService } from '../../modules/bluesky/bluesky.service.js'

export class BlueskyPublishStrategy implements IPublishStrategy {
  private readonly service: BlueskyService

  constructor() {
    this.service = new BlueskyService(new BlueskyRepository(), new BlueskyClient())
  }

  async publish(context: PublishContext): Promise<string> {
    const isImage = context.mimeType.startsWith('image/')

    if (isImage) {
      const result = await this.service.postImage({
        userId: context.userId,
        imageUrl: context.mediaUrl,
        mimeType: context.mimeType,
        caption: context.caption,
        altText: '',
      })
      return result.uri
    }

    const result = await this.service.postText({
      userId: context.userId,
      text: context.caption,
    })

    return result.uri
  }
}
