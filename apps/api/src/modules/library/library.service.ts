import type {
  ILibraryRepository,
  LibraryFilters,
  UpdateLibraryItemDto,
} from '../../interfaces/library.interfaces.js'
import type { IMediaRepository } from '../../interfaces/media.interfaces.js'

export class LibraryService {
  constructor(
    private readonly repository: ILibraryRepository,
    private readonly mediaRepository: IMediaRepository
  ) {}

  async createItem(
    userId: string,
    dto: {
      assetId?: string
      assetIds?: string[]
      title?: string
      caption?: string
      hashtags: string[]
      platforms: string[]
    }
  ) {
    const rawAssetIds = dto.assetIds && dto.assetIds.length > 0
      ? dto.assetIds
      : dto.assetId
        ? [dto.assetId]
        : []

    if (rawAssetIds.length === 0) {
      throw new Error('Asset not found')
    }

    const assetIds = Array.from(new Set(rawAssetIds))
    const resolvedAssets = await Promise.all(assetIds.map((assetId) => this.mediaRepository.findById(assetId)))

    if (resolvedAssets.some((asset) => !asset || asset.userId !== userId)) {
      throw new Error('Asset not found')
    }

    if (resolvedAssets.some((asset) => asset?.status !== 'READY')) {
      throw new Error('Asset is not ready')
    }

    return this.repository.create({
      ...dto,
      assetId: assetIds[0],
      assetIds,
      userId,
      status: 'DRAFT',
    })
  }

  async getItems(userId: string, filters: LibraryFilters = {}) {
    return this.repository.findByUserId(userId, filters)
  }

  async updateItem(id: string, userId: string, dto: UpdateLibraryItemDto) {
    const item = await this.repository.findById(id)

    if (!item || item.userId !== userId) {
      throw new Error('Item not found')
    }

    if (item.status === 'POSTED') {
      throw new Error('Cannot edit a posted item')
    }

    return this.repository.update(id, dto)
  }

  async deleteItem(id: string, userId: string) {
    const item = await this.repository.findById(id)

    if (!item || item.userId !== userId) {
      throw new Error('Item not found')
    }

    if (item.status === 'SCHEDULED') {
      throw new Error('Cannot delete a scheduled item. Please cancel the scheduled post first.')
    }

    await this.repository.delete(id)
  }
}
