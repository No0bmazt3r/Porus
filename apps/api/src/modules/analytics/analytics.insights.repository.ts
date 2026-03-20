import type { PrismaClient } from '@prisma/client'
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

    // TODO: Persist to AnalyticsInsightSnapshot table when DB migration is applied
    // For now, returns in-memory structure to unblock frontend
    // Example usage would be:
    // const snapshot = await this._prisma.analyticsInsightSnapshot.upsert({...})
    void this._prisma // Ensure prisma is used

    return {
      id: `insight_${userId}_${Date.now()}`,
      userId,
      insights,
      plan,
      generatedAt: insights.generatedAt,
      expiresAt: expiresAt.toISOString(),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    }
  }

  /**
   * Get cached insights if available and not expired
   */
  async getCachedSnapshot(userId: string, period: '7days' | '30days'): Promise<AIInsightSnapshot | null> {
    // TODO: Query actual snapshot from database using the new AnalyticsInsightSnapshot model
    // For now, returns null to trigger fresh generation
    void userId
    void period
    return null
  }

  /**
   * Determine if fresh insights should be generated based on plan
   */
  shouldRefresh(snapshot: AIInsightSnapshot | null, plan: UserPlan): boolean {
    if (!snapshot) return true

    const expiresAt = new Date(snapshot.expiresAt)
    const now = new Date()

    if (now > expiresAt) return true

    // Free plan: always recompute (TTL=0)
    if (plan === 'free') return true

    return false
  }
}
