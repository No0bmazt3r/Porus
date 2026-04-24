import { parseFacebookError } from './facebook.error.js'
import { FacebookClient } from './facebook.client.js'
import { FacebookRepository } from './facebook.repository.js'
import { resolveAccessContext } from './facebook-access.js'
import type { PostImageInput, PostTextInput } from './facebook.types.js'

export class FacebookPublishingService {
  constructor(
    private readonly repository: FacebookRepository,
    private readonly client: FacebookClient
  ) {}

  async postText(input: PostTextInput) {
    try {
      const { connection, pageAccessToken } = await resolveAccessContext(
        this.repository,
        input.userId,
        input.pageId
      )
      const result = await this.client.createTextPost({
        pageAccessToken,
        pageId: connection.pageId,
        message: input.message,
        link: input.link,
      })
      const facebookPostId = result.post_id ?? result.id
      const record = await this.repository.createPostRecord({
        connectionId: connection.id,
        caption: input.message,
        mediaUrls: [],
        mediaType: input.link ? 'LINK' : 'TEXT',
        link: input.link,
        status: 'POSTED',
        facebookPostId,
        facebookUrl: `https://www.facebook.com/${facebookPostId}`,
        postedAt: new Date(),
      })
      return { postId: record.id, facebookPostId, facebookUrl: record.facebookUrl }
    } catch (error) {
      throw new Error(parseFacebookError(error))
    }
  }

  async postImage(input: PostImageInput) {
    try {
      const { connection, pageAccessToken } = await resolveAccessContext(
        this.repository,
        input.userId,
        input.pageId
      )
      const result = await this.client.createImagePost({
        pageAccessToken,
        pageId: connection.pageId,
        imageUrl: input.imageUrl,
        message: input.message,
      })
      const facebookPostId = result.post_id ?? result.id
      const record = await this.repository.createPostRecord({
        connectionId: connection.id,
        caption: input.message ?? '',
        mediaUrls: [input.imageUrl],
        mediaType: 'IMAGE',
        status: 'POSTED',
        facebookPostId,
        facebookUrl: `https://www.facebook.com/${facebookPostId}`,
        postedAt: new Date(),
      })
      return { postId: record.id, facebookPostId, facebookUrl: record.facebookUrl }
    } catch (error) {
      throw new Error(parseFacebookError(error))
    }
  }
}
