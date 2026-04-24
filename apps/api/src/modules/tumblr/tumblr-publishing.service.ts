import { parseTumblrError } from './tumblr.error.js'
import { TumblrClient } from './tumblr.client.js'
import { TumblrRepository } from './tumblr.repository.js'
import { resolveAccessContext } from './tumblr-access.js'
import type { PostImageInput, PostTextInput } from './tumblr.types.js'

export class TumblrPublishingService {
  constructor(
    private readonly repository: TumblrRepository,
    private readonly client: TumblrClient
  ) {}

  async postText(input: PostTextInput) {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        input.userId,
        input.tumblrUserName
      )

      const blogName = input.blogName || connection.primaryBlogName || connection.tumblrUserName
      const result = await this.client.createTextPost({
        accessToken,
        blogName,
        title: input.title,
        body: input.body,
        tags: input.tags,
      })

      const record = await this.repository.createPostRecord({
        connectionId: connection.id,
        blogName,
        title: input.title,
        caption: input.body,
        mediaUrls: [],
        mediaType: 'TEXT',
        tags: input.tags,
        status: 'POSTED',
        tumblrPostId: result.id,
        tumblrUrl: `https://${blogName}.tumblr.com/post/${result.id}`,
        postedAt: new Date(),
      })

      return {
        postId: record.id,
        tumblrPostId: result.id,
        tumblrUrl: record.tumblrUrl,
      }
    } catch (error) {
      throw new Error(parseTumblrError(error))
    }
  }

  async postImage(input: PostImageInput) {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        input.userId,
        input.tumblrUserName
      )

      const blogName = input.blogName || connection.primaryBlogName || connection.tumblrUserName
      const result = await this.client.createImagePost({
        accessToken,
        blogName,
        imageUrl: input.imageUrl,
        caption: input.caption,
        tags: input.tags,
      })

      const record = await this.repository.createPostRecord({
        connectionId: connection.id,
        blogName,
        caption: input.caption,
        mediaUrls: [input.imageUrl],
        mediaType: 'IMAGE',
        tags: input.tags,
        status: 'POSTED',
        tumblrPostId: result.id,
        tumblrUrl: `https://${blogName}.tumblr.com/post/${result.id}`,
        postedAt: new Date(),
      })

      return {
        postId: record.id,
        tumblrPostId: result.id,
        tumblrUrl: record.tumblrUrl,
      }
    } catch (error) {
      throw new Error(parseTumblrError(error))
    }
  }
}
