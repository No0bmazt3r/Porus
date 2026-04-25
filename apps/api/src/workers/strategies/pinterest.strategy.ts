import type { IPublishStrategy, PublishContext } from '../../interfaces/publish.interfaces.js'
import type { PinterestClient } from '../../modules/pinterest/pinterest.client.js'
import type { PinterestRepository } from '../../modules/pinterest/pinterest.repository.js'
import type { PinterestService } from '../../modules/pinterest/pinterest.service.js'
import { decryptToken } from '../../shared/security/token-cipher.js'

export class PinterestPublishStrategy implements IPublishStrategy {
  constructor(
    private readonly service: PinterestService,
    private readonly repository: PinterestRepository,
    private readonly client: PinterestClient
  ) {}

  async publish(context: PublishContext): Promise<string> {
    const primary = await this.repository.getPrimaryConnection(context.userId)
    if (!primary) throw new Error('No active Pinterest connection for user')

    // Scheduler does not yet pass a boardId — use the first board.
    // TODO: extend ScheduledPost / LibraryItem with per-platform metadata (boardId).
    const boards = (await this.client.listBoards(decryptToken(primary.encryptedToken))) as {
      items?: Array<{ id: string }>
    }
    const boardId = boards.items?.[0]?.id
    if (!boardId) throw new Error('No Pinterest board available for user')

    const result = await this.service.postImage({
      userId: context.userId,
      boardId,
      imageUrl: context.mediaUrl,
      description: context.caption,
    })
    return result.pinUrl ?? result.pinId
  }
}
