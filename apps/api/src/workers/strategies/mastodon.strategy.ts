import type { IPublishStrategy, PublishContext } from '../../interfaces/publish.interfaces.js'
import type { MastodonService } from '../../modules/mastodon/mastodon.service.js'

export class MastodonPublishStrategy implements IPublishStrategy {
  constructor(private readonly service: MastodonService) {}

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
      return result.url ?? result.statusId
    }

    const result = await this.service.postText({
      userId: context.userId,
      text: context.caption,
    })

    return result.url ?? result.statusId
  }
}
