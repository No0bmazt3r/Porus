import { parsePinterestError } from './pinterest.error.js'
import { PinterestClient } from './pinterest.client.js'
import { PinterestRepository } from './pinterest.repository.js'
import { resolveAccessContext } from './pinterest-access.js'
import type { PostImageInput } from './pinterest.types.js'

export class PinterestPublishingService {
  constructor(
    private readonly repository: PinterestRepository,
    private readonly client: PinterestClient
  ) {}

  async postImage(input: PostImageInput) {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        input.userId,
        input.pinterestUserId
      )

      const pin = await this.client.createImagePin({
        accessToken,
        boardId: input.boardId,
        title: input.title,
        description: input.description,
        imageUrl: input.imageUrl,
        link: input.link,
      })

      const record = await this.repository.createPostRecord({
        connectionId: connection.id,
        boardId: input.boardId,
        title: input.title,
        caption: input.description,
        mediaUrls: [input.imageUrl],
        mediaType: 'IMAGE',
        link: input.link,
        status: 'POSTED',
        pinId: pin.id,
        pinUrl: `https://www.pinterest.com/pin/${pin.id}/`,
        postedAt: new Date(),
      })

      return { postId: record.id, pinId: pin.id, pinUrl: record.pinUrl }
    } catch (error) {
      throw new Error(parsePinterestError(error))
    }
  }
}
