import type { IPublishStrategy, PublishContext } from '../../interfaces/publish.interfaces.js'
import { TumblrClient } from '../../modules/tumblr/tumblr.client.js'
import { TumblrRepository } from '../../modules/tumblr/tumblr.repository.js'
import { TumblrService } from '../../modules/tumblr/tumblr.service.js'

export class TumblrPublishStrategy implements IPublishStrategy {
  private readonly service: TumblrService
  private readonly repository: TumblrRepository

  constructor() {
    this.repository = new TumblrRepository()
    this.service = new TumblrService(this.repository, new TumblrClient())
  }

  async publish(context: PublishContext): Promise<string> {
    const primary = await this.repository.getPrimaryConnection(context.userId)
    if (!primary) throw new Error('No active Tumblr connection for user')
    const blogName = primary.primaryBlogName ?? primary.tumblrUserName

    const isImage = context.mimeType.startsWith('image/')
    if (isImage) {
      const result = await this.service.postImage({
        userId: context.userId,
        blogName,
        imageUrl: context.mediaUrl,
        caption: context.caption,
      })
      return result.tumblrUrl ?? result.tumblrPostId
    }

    const result = await this.service.postText({
      userId: context.userId,
      blogName,
      body: context.caption,
    })
    return result.tumblrUrl ?? result.tumblrPostId
  }
}
