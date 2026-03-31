import { parseRedditError } from './reddit.error.js'
import { RedditClient } from './reddit.client.js'
import { RedditRepository } from './reddit.repository.js'
import { resolveAccessContext } from './reddit-access.js'
import type { PostTextInput } from './reddit.types.js'

export class RedditTextPostService {
  constructor(
    private readonly repository: RedditRepository,
    private readonly client: RedditClient
  ) {}

  async postText(input: PostTextInput) {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        input.userId,
        input.redditUsername
      )

      const result = await this.client.submitPost({
        accessToken,
        subreddit: input.subreddit,
        title: input.title,
        kind: 'self',
        text: input.text,
      })

      await this.repository.createPostRecord({
        connectionId: connection.id,
        subreddit: input.subreddit,
        title: input.title,
        caption: input.text,
        mediaUrls: [],
        mediaType: 'TEXT',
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
