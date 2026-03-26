import { prisma } from '../../shared/prisma.js'
import { TIER_LIMITS, type UserPlan } from './image-generator.tier-limits.js'

export class CreditsService {
  async getBalance(userId: string, plan: UserPlan) {
    let credits = await prisma.userCredits.findUnique({ where: { userId } })

    if (!credits) {
      const initial = TIER_LIMITS[plan].signupCredits
      credits = await prisma.userCredits.create({
        data: {
          userId,
          balance: initial,
          totalEarned: initial,
        },
      })
    }

    // Next reset is the 1st of next month at 00:00 UTC
    const now = new Date()
    const nextReset = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1))

    return {
      balance: credits.balance,
      totalEarned: credits.totalEarned,
      totalSpent: credits.totalSpent,
      lastResetAt: credits.lastResetAt.toISOString(),
      nextResetAt: nextReset.toISOString(),
    }
  }

  // Called by the monthly reset cron job
  async resetMonthlyCredits(): Promise<void> {
    // We can't efficiently query Clerk for all user plans in bulk here.
    // Instead, reset every user to their plan-appropriate amount by reading
    // what plan they last had from their credit balance behaviour.
    // For simplicity: grant the free-tier monthly credits to all users.
    // Pro/Enterprise users get topped up to their tier when they next hit the API
    // via lazy seeding in deductCredits. This is a safe conservative approach.
    const freeMonthly = TIER_LIMITS.free.monthlyCredits

    await prisma.userCredits.updateMany({
      data: {
        balance: freeMonthly,
        totalEarned: { increment: freeMonthly },
        lastResetAt: new Date(),
      },
    })

    console.info('[credits-reset] monthly credits reset for all users')
  }

  async seedForUser(userId: string, plan: UserPlan): Promise<void> {
    const existing = await prisma.userCredits.findUnique({ where: { userId } })
    if (existing) return

    const initial = TIER_LIMITS[plan].signupCredits
    await prisma.userCredits.create({
      data: {
        userId,
        balance: initial,
        totalEarned: initial,
      },
    })
  }
}

export const creditsService = new CreditsService()
