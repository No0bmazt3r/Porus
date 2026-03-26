/**
 * ImageGenerationService
 * Single responsibility: orchestrate a text-to-image generation request.
 * Validates tier limits, deducts credits atomically, calls the AI API,
 * uploads results to object storage, and persists records.
 */
import { prisma } from '../../shared/prisma.js'
import { storageClient } from '../../shared/storage.client.js'
import { imageGenClient } from './image-gen.client.js'
import {
  CREDIT_COST,
  RATIO_DIMENSIONS,
  type GenerateTextToImageDto,
  type GenerationResult,
} from './image-generator.types.js'
import { TIER_LIMITS, type UserPlan } from './image-generator.tier-limits.js'

const IMAGE_URL_TTL_SECONDS = 7 * 24 * 3600

export class ImageGenerationService {
  validateTierLimits(plan: UserPlan, dto: GenerateTextToImageDto): void {
    const limits = TIER_LIMITS[plan]

    if (dto.count > limits.maxCountPerGeneration) {
      throw new Error(
        `Your ${plan} plan allows max ${limits.maxCountPerGeneration} image(s) per generation`
      )
    }

    if (!limits.allowedQualities.includes(dto.quality)) {
      const needed = dto.quality === 'ultra' ? 'enterprise' : 'pro'
      throw new Error(`${dto.quality} quality requires ${needed} plan`)
    }

  }

  async generate(
    userId: string,
    plan: UserPlan,
    dto: GenerateTextToImageDto
  ): Promise<GenerationResult[]> {
    this.validateTierLimits(plan, dto)

    const costPerImage = CREDIT_COST[dto.quality]
    const totalCost = costPerImage * dto.count

    await this.deductCredits(userId, plan, totalCost)

    const jobs = Array.from({ length: dto.count }, () =>
      this.generateSingle(userId, dto, costPerImage)
    )

    const settled = await Promise.allSettled(jobs)
    const results: GenerationResult[] = []
    let failures = 0

    for (const outcome of settled) {
      if (outcome.status === 'fulfilled') {
        results.push(outcome.value)
      } else {
        failures++
        console.error('[image-generation] single job failed:', outcome.reason)
      }
    }

    // Record prompt history regardless of outcome
    await prisma.generationPromptHistory.create({
      data: {
        userId,
        prompt: dto.prompt,
        provider: dto.provider,
        model: dto.model,
        status: results.length > 0 ? 'completed' : 'failed',
      },
    })

    // Refund credits for failed images
    if (failures > 0) {
      const refundAmount = costPerImage * failures
      await prisma.userCredits.update({
        where: { userId },
        data: {
          balance: { increment: refundAmount },
          totalSpent: { decrement: refundAmount },
        },
      })
    }

    if (results.length === 0) {
      throw new Error('All image generations failed. Credits have been refunded.')
    }

    return results
  }

  private async generateSingle(
    userId: string,
    dto: GenerateTextToImageDto,
    creditsUsed: number
  ): Promise<GenerationResult> {
    const imageBuffer = await imageGenClient.generateFromText(dto)

    const nonce = Math.random().toString(36).slice(2, 8)
    const key = `images/${userId}/${Date.now()}-${nonce}.png`

    await storageClient.putObject(key, imageBuffer, 'image/png')

    const storageUrl = await storageClient.presignGet(key, IMAGE_URL_TTL_SECONDS)
    const dims = RATIO_DIMENSIONS[dto.ratio] ?? { width: 1024, height: 1024 }

    const record = await prisma.generatedImage.create({
      data: {
        userId,
        prompt: dto.prompt,
        provider: dto.provider,
        model: dto.model,
        style: dto.style,
        ratio: dto.ratio,
        quality: dto.quality,
        width: dims.width,
        height: dims.height,
        storageKey: key,
        creditsUsed,
      },
    })

    return {
      id: record.id,
      storageUrl,
      prompt: record.prompt,
      provider: record.provider as any,
      model: record.model,
      style: record.style ?? undefined,
      ratio: record.ratio as any,
      quality: record.quality as any,
      width: record.width,
      height: record.height,
      creditsUsed: record.creditsUsed,
      isFavorited: record.isFavorited,
      createdAt: record.createdAt.toISOString(),
    }
  }

  private async deductCredits(
    userId: string,
    plan: UserPlan,
    amount: number
  ): Promise<void> {
    await prisma.$transaction(async (tx) => {
      let credits = await tx.userCredits.findUnique({ where: { userId } })

      // Lazily seed credits for users who existed before this feature shipped
      if (!credits) {
        const initial = TIER_LIMITS[plan].signupCredits
        credits = await tx.userCredits.create({
          data: { userId, balance: initial, totalEarned: initial },
        })
      }

      if (credits.balance < amount) {
        throw new Error(
          `Insufficient credits. Need ${amount}, have ${credits.balance}. Upgrade your plan or purchase more credits.`
        )
      }

      await tx.userCredits.update({
        where: { userId },
        data: {
          balance: { decrement: amount },
          totalSpent: { increment: amount },
        },
      })
    })
  }
}
