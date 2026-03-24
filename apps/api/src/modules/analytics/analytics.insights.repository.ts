import type { PrismaClient, Prisma } from '@prisma/client'
import type { AIInsights, AIInsightSnapshot, UserPlan } from './analytics.insights.types.js'

export class AnalyticsInsightsRepository {
  private _prisma: PrismaClient

  constructor(prisma: PrismaClient) {
    this._prisma = prisma
  }

  /**
   * Save insights snapshot to database
   */
  async saveSnapshot(
    userId: string,
    insights: AIInsights,
    plan: UserPlan,
    ttlMinutes: number
  ): Promise<AIInsightSnapshot> {
    const now = new Date()
    const expiresAt = new Date(now.getTime() + ttlMinutes * 60 * 1000)

    const snapshot = await this._prisma.analyticsInsightSnapshot.upsert({
      where: {
        userId_period_plan: {
          userId,
          period: insights.period,
          plan,
        },
      },
      update: {
        insights: insights as unknown as Prisma.InputJsonValue,
        confidence: insights.confidence,
        expiresAt,
        updatedAt: now,
      },
      create: {
        userId,
        period: insights.period,
        plan,
        insights: insights as unknown as Prisma.InputJsonValue,
        confidence: insights.confidence,
        expiresAt,
        createdAt: now,
        updatedAt: now,
      },
    })

    return {
      id: snapshot.id,
      userId: snapshot.userId,
      insights: snapshot.insights as unknown as AIInsights,
      plan: snapshot.plan as UserPlan,
      generatedAt: snapshot.createdAt.toISOString(),
      expiresAt: snapshot.expiresAt.toISOString(),
      createdAt: snapshot.createdAt.toISOString(),
      updatedAt: snapshot.updatedAt.toISOString(),
    }
  }

  /**
   * Get cached insights if available and not expired
   */
  async getCachedSnapshot(
    userId: string,
    period: '7days' | '30days'
  ): Promise<AIInsightSnapshot | null> {
    const snapshot = await this._prisma.analyticsInsightSnapshot.findFirst({
      where: {
        userId,
        period,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    if (!snapshot) return null

    return {
      id: snapshot.id,
      userId: snapshot.userId,
      insights: snapshot.insights as unknown as AIInsights,
      plan: snapshot.plan as UserPlan,
      generatedAt: snapshot.createdAt.toISOString(),
      expiresAt: snapshot.expiresAt.toISOString(),
      createdAt: snapshot.createdAt.toISOString(),
      updatedAt: snapshot.updatedAt.toISOString(),
    }
  }

  /**
   * Determine if fresh insights should be generated based on plan
   */
  shouldRefresh(snapshot: AIInsightSnapshot | null, _plan: UserPlan): boolean {
    if (!snapshot) return true

    const expiresAt = new Date(snapshot.expiresAt)
    const now = new Date()

    if (now > expiresAt) return true

    // Only force refresh if explicitly requested or if we don't have a snapshot
    // The expiresAt check above handles the TTL (1h for paid, 24h for free)
    return false
  }
}
