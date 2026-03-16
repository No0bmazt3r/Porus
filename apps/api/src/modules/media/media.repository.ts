import type { MediaAsset, MediaStatus } from '@prisma/client'
import type {
  CreateMediaAssetDto,
  IMediaRepository,
  MediaMetadata,
} from '../../interfaces/media.interfaces.js'
import { prisma } from '../../shared/prisma.js'

export class MediaRepository implements IMediaRepository {
  async create(data: CreateMediaAssetDto): Promise<MediaAsset> {
    return prisma.mediaAsset.create({ data })
  }

  async findById(id: string): Promise<MediaAsset | null> {
    return prisma.mediaAsset.findUnique({ where: { id } })
  }

  async findByUserId(userId: string): Promise<MediaAsset[]> {
    return prisma.mediaAsset.findMany({
      where: { userId, status: { not: 'DELETED' } },
      orderBy: { createdAt: 'desc' },
    })
  }

  async updateStatus(id: string, status: MediaStatus): Promise<MediaAsset> {
    return prisma.mediaAsset.update({ where: { id }, data: { status } })
  }

  async updateMetadata(id: string, meta: MediaMetadata): Promise<MediaAsset> {
    return prisma.mediaAsset.update({ where: { id }, data: meta })
  }

  async sumSizeByUserId(userId: string): Promise<number> {
    const result = await prisma.mediaAsset.aggregate({
      where: {
        userId,
        status: { not: 'DELETED' },
      },
      _sum: { size: true },
    })

    return result._sum.size ?? 0
  }

  async softDelete(id: string): Promise<void> {
    await prisma.mediaAsset.update({
      where: { id },
      data: { status: 'DELETED' },
    })
  }
}
