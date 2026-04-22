import type { IPublishStrategy, PublishContext } from '../../interfaces/publish.interfaces.js'
import { MastodonClient } from '../../modules/mastodon/mastodon.client.js'
import { MastodonRepository } from '../../modules/mastodon/mastodon.repository.js'
import { MastodonService } from '../../modules/mastodon/mastodon.service.js'

export class MastodonPublishStrategy implements IPublishStrategy {
  private readonly service: MastodonService

  constructor() {
    this.service = new MastodonService(new MastodonRepository(), new MastodonClient())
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
      return result.url ?? result.statusId
    }

    const result = await this.service.postText({
      userId: context.userId,
      text: context.caption,
    })

    return result.url ?? result.statusId
  }
}
