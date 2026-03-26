/**
 * ImageHistoryService
 * Single responsibility: manage the lifecycle of already-generated images.
 * Handles listing, deletion, and favouriting — no AI calls made here.
 */
import { prisma } from '../../shared/prisma.js'
import { storageClient } from '../../shared/storage.client.js'
import { env } from '../../shared/env.js'
import type { GenerationResult, PaginatedImages, Provider, AspectRatio, Quality } from './image-generator.types.js'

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
        storageKey: r.storageKey,
        storageUrl: await storageClient.presignGet(r.storageKey, IMAGE_URL_TTL_SECONDS),
        prompt: r.prompt,
        provider: r.provider as Provider,
        model: r.model,
        style: r.style ?? undefined,
        ratio: r.ratio as AspectRatio,
        quality: r.quality as Quality,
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

  async addToLibrary(
    userId: string,
    imageId: string,
    dto: { caption?: string; hashtags: string[]; platforms: string[] }
  ): Promise<{ libraryItemId: string }> {
    const image = await prisma.generatedImage.findFirst({ where: { id: imageId, userId } })
    if (!image) throw new Error('Image not found')

    // Idempotent: reuse an existing MediaAsset for this key if already registered
    let assetId: string
    const existing = await prisma.mediaAsset.findUnique({ where: { key: image.storageKey } })

    if (existing) {
      assetId = existing.id
    } else {
      const { size } = await storageClient.statObject(image.storageKey)
      const asset = await prisma.mediaAsset.create({
        data: {
          userId,
          key: image.storageKey,
          filename: `generated-${image.id}.png`,
          mimeType: 'image/png',
          size,
          width: image.width,
          height: image.height,
          bucketName: env.MINIO_BUCKET,
          status: 'READY',
        },
      })
      assetId = asset.id
    }

    // Idempotent: return existing library item if already added
    const existingItem = await prisma.libraryItem.findFirst({ where: { userId, assetId } })
    if (existingItem) return { libraryItemId: existingItem.id }

    const libraryItem = await prisma.libraryItem.create({
      data: {
        userId,
        assetId,
        assetIds: [assetId],
        caption: dto.caption ?? null,
        hashtags: dto.hashtags,
        platforms: dto.platforms,
        status: 'DRAFT',
      },
    })

    return { libraryItemId: libraryItem.id }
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
