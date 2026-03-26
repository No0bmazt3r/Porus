/**
 * ImageHistoryService
 * Single responsibility: manage the lifecycle of already-generated images.
 * Handles listing, deletion, and favouriting — no AI calls made here.
 */
import { prisma } from '../../shared/prisma.js'
import { storageClient } from '../../shared/storage.client.js'
import type { GenerationResult, PaginatedImages } from './image-generator.types.js'

const IMAGE_URL_TTL_SECONDS = 7 * 24 * 3600

export class ImageHistoryService {
  async listImages(
    userId: string,
    page: number,
    limit: number,
    filter: 'all' | 'favorites' = 'all'
  ): Promise<PaginatedImages> {
    const where = {
      userId,
      ...(filter === 'favorites' ? { isFavorited: true } : {}),
    }

    const [records, total] = await Promise.all([
      prisma.generatedImage.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.generatedImage.count({ where }),
    ])

    const items: GenerationResult[] = await Promise.all(
      records.map(async (r) => ({
        id: r.id,
        storageUrl: await storageClient.presignGet(r.storageKey, IMAGE_URL_TTL_SECONDS),
        prompt: r.prompt,
        provider: r.provider as any,
        model: r.model,
        style: r.style ?? undefined,
        ratio: r.ratio as any,
        quality: r.quality as any,
        width: r.width,
        height: r.height,
        creditsUsed: r.creditsUsed,
        isFavorited: r.isFavorited,
        createdAt: r.createdAt.toISOString(),
      }))
    )

    return { items, total, page, limit }
  }

  async deleteImage(userId: string, imageId: string): Promise<void> {
    const image = await prisma.generatedImage.findFirst({
      where: { id: imageId, userId },
    })
    if (!image) throw new Error('Image not found')

    await Promise.all([
      storageClient.deleteObject(image.storageKey),
      prisma.generatedImage.delete({ where: { id: imageId } }),
    ])
  }

  async toggleFavorite(userId: string, imageId: string): Promise<{ isFavorited: boolean }> {
    const image = await prisma.generatedImage.findFirst({
      where: { id: imageId, userId },
      select: { isFavorited: true },
    })
    if (!image) throw new Error('Image not found')

    const updated = await prisma.generatedImage.update({
      where: { id: imageId },
      data: { isFavorited: !image.isFavorited },
      select: { isFavorited: true },
    })

    return { isFavorited: updated.isFavorited }
  }
}
