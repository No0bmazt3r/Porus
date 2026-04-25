import type { LibraryItem, LibraryStatus } from '@prisma/client'
import type {
  CreateLibraryItemDto,
  ILibraryRepository,
  LibraryFilters,
  UpdateLibraryItemDto,
} from '../../interfaces/library.interfaces.js'
import { prisma } from '../../shared/prisma.js'
import type { Tx } from '../../shared/db/with-transaction.js'

export class LibraryRepository implements ILibraryRepository {
  async create(data: CreateLibraryItemDto): Promise<LibraryItem> {
    return prisma.libraryItem.create({ data })
  }

  async findById(id: string): Promise<LibraryItem | null> {
    return prisma.libraryItem.findUnique({ where: { id } })
  }

  async findByUserId(userId: string, filters: LibraryFilters = {}): Promise<LibraryItem[]> {
    return prisma.libraryItem.findMany({
      where: {
        userId,
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.platform ? { platforms: { has: filters.platform } } : {}),
      },
      orderBy: { createdAt: 'desc' },
    })
  }

  async update(id: string, data: UpdateLibraryItemDto): Promise<LibraryItem> {
    return prisma.libraryItem.update({
      where: { id },
      data,
    })
  }

  async updateStatus(id: string, status: LibraryStatus, tx?: Tx): Promise<LibraryItem> {
    const client = tx ?? prisma
    return client.libraryItem.update({
      where: { id },
      data: { status },
    })
  }

  async delete(id: string): Promise<void> {
    await prisma.libraryItem.delete({ where: { id } })
  }
}
