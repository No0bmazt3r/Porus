import type {
  CreateLibraryItemDto,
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

  async createItem(userId: string, dto: Omit<CreateLibraryItemDto, 'userId' | 'status'>) {
    const asset = await this.mediaRepository.findById(dto.assetId)

    if (!asset || asset.userId !== userId) {
      throw new Error('Asset not found')
    }

    if (asset.status !== 'READY') {
      throw new Error('Asset is not ready')
    }

    return this.repository.create({
      ...dto,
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
      throw new Error('Cannot delete a scheduled item')
    }

    await this.repository.delete(id)
  }
}
