import type { IPublishStrategy, PublishContext } from '../../interfaces/publish.interfaces.js'
import { RedditClient } from '../../modules/reddit/reddit.client.js'
import { RedditRepository } from '../../modules/reddit/reddit.repository.js'
import { RedditService } from '../../modules/reddit/reddit.service.js'

export class RedditPublishStrategy implements IPublishStrategy {
  private readonly service: RedditService

  constructor() {
    this.service = new RedditService(new RedditRepository(), new RedditClient())
  }

  async publish(context: PublishContext): Promise<string> {
    // Reddit requires a subreddit and title — use platform-specific metadata if available
    // For v1 we default to r/test subreddit; callers should pass metadata in the future
    const subreddit = (context as { subreddit?: string }).subreddit ?? 'test'
    const title = context.caption.slice(0, 300) || 'New post'

    if (context.mimeType.startsWith('image/') && context.mediaUrl) {
      const result = await this.service.postImage({
        userId: context.userId,
        subreddit,
        title,
        imageUrl: context.mediaUrl,
        caption: context.caption,
      })
      return result.url
    }

    if (context.mediaUrl) {
      const result = await this.service.postLink({
        userId: context.userId,
        subreddit,
        title,
        url: context.mediaUrl,
      })
      return result.url
    }

    const result = await this.service.postText({
      userId: context.userId,
      subreddit,
      title,
      text: context.caption,
    })

    return result.url
  }
}
