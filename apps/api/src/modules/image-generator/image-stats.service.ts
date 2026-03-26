/**
 * ImageStatsService
 * Single responsibility: read-only analytics and model discovery.
 * No writes, no storage operations.
 */
import { prisma } from '../../shared/prisma.js'
import { imageGenClient } from './image-gen.client.js'
import type { UsageStats, RecentPrompt } from './image-generator.types.js'

export class ImageStatsService {
  async getStats(userId: string): Promise<UsageStats> {
    const monthStart = new Date(
      Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1)
    )

    const [total, thisMonth, credits] = await Promise.all([
      prisma.generatedImage.count({ where: { userId } }),
      prisma.generatedImage.count({
        where: { userId, createdAt: { gte: monthStart } },
      }),
      prisma.userCredits.findUnique({ where: { userId } }),
    ])

    return {
      totalGenerated: total,
      thisMonth,
      creditsBalance: credits?.balance ?? 0,
      totalSpent: credits?.totalSpent ?? 0,
    }
  }

  async getRecentPrompts(userId: string, limit = 10): Promise<RecentPrompt[]> {
    const rows = await prisma.generationPromptHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      select: { id: true, prompt: true, model: true, status: true, createdAt: true },
    })

    return rows.map((r) => ({
      id: r.id,
      prompt: r.prompt,
      model: r.model,
      status: r.status,
      createdAt: r.createdAt.toISOString(),
    }))
  }

  async getModels() {
    try {
      return await imageGenClient.getFeatures()
    } catch {
      // AI service unreachable — return a sensible default so the UI doesn't 500
      return {
        providers: {
          huggingface: {
            textToImage: [
              'stabilityai/stable-diffusion-xl-base-1.0',
              'black-forest-labs/FLUX.1-dev',
              'black-forest-labs/FLUX.1-schnell',
            ],
            imageToImage: [],
          },
        },
      }
    }
  }
}
