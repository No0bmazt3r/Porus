import type { LibraryItem, LibraryStatus } from '@prisma/client'
import type { Tx } from '../shared/db/with-transaction.js'

export type LibraryFilters = {
  status?: LibraryStatus
  platform?: string
}

export type CreateLibraryItemDto = {
  userId: string
  assetId: string
  assetIds: string[]
  title?: string
  caption?: string
  hashtags: string[]
  platforms: string[]
  status: LibraryStatus
}

export type UpdateLibraryItemDto = {
  title?: string
  caption?: string
  hashtags?: string[]
  platforms?: string[]
}

export interface ILibraryRepository {
  create(data: CreateLibraryItemDto): Promise<LibraryItem>
  findById(id: string): Promise<LibraryItem | null>
  findByUserId(userId: string, filters?: LibraryFilters): Promise<LibraryItem[]>
  update(id: string, data: UpdateLibraryItemDto): Promise<LibraryItem>
  updateStatus(id: string, status: LibraryStatus, tx?: Tx): Promise<LibraryItem>
  delete(id: string): Promise<void>
}
