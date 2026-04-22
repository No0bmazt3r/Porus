import { parseRedditError } from './reddit.error.js'
import { RedditClient } from './reddit.client.js'
import { RedditRepository } from './reddit.repository.js'
import { resolveAccessContext } from './reddit-access.js'
import type { PostImageInput } from './reddit.types.js'

// Reddit image upload requires a multi-step S3 presigned URL flow.
// For v1, we post the image as a link post using the image URL directly.
export class RedditImagePostService {
  constructor(
    private readonly repository: RedditRepository,
    private readonly client: RedditClient
  ) {}

  async postImage(input: PostImageInput) {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        input.userId,
        input.redditUsername
      )

      // Post as a link to the image URL
      const result = await this.client.submitPost({
        accessToken,
        subreddit: input.subreddit,
        title: input.title,
        kind: 'link',
        url: input.imageUrl,
      })

      await this.repository.createPostRecord({
        connectionId: connection.id,
        subreddit: input.subreddit,
        title: input.title,
        caption: input.caption,
        mediaUrls: [input.imageUrl],
        mediaType: 'IMAGE',
        status: 'POSTED',
        redditPostId: result.id,
        redditUrl: result.url,
        postedAt: new Date(),
      })

      return { postId: result.id, url: result.url }
    } catch (error) {
      throw new Error(parseRedditError(error))
    }
  }
}
