import type { PrismaClient } from '@prisma/client'
import type { AnalyticsOverviewMetrics, AnalyticsRange, FollowerSource } from './analytics.types.js'

function scopeForRange(range: AnalyticsRange) {
  return `dashboard_overview_${range}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function toOverviewMetrics(payload: unknown, fetchedAt: Date): AnalyticsOverviewMetrics | null {
  if (!isRecord(payload)) {
    return null
  }

  const totalLikes = Number(payload.totalLikes)
  const totalComments = Number(payload.totalComments ?? 0)
  const totalViews = Number(payload.totalViews ?? 0)
  const totalInteractions = Number(payload.totalInteractions ?? 0)
  const totalImpressions = Number(payload.totalImpressions ?? 0)
  const engagementRate = Number(payload.engagementRate)
  const totalFollowers = Number(payload.totalFollowers ?? 0)
  const followersGrowth = Number(payload.followersGrowth)
  const scheduledPosts = Number(payload.scheduledPosts)
  const followerSourceRaw = payload.followerSource
  const followerSource: FollowerSource =
    followerSourceRaw === 'live' ||
    followerSourceRaw === 'fallback' ||
    followerSourceRaw === 'mixed' ||
    followerSourceRaw === 'none'
      ? followerSourceRaw
      : 'none'

  if (
    Number.isNaN(totalLikes) ||
    Number.isNaN(totalComments) ||
    Number.isNaN(totalViews) ||
    Number.isNaN(totalInteractions) ||
    Number.isNaN(totalImpressions) ||
    Number.isNaN(engagementRate) ||
    Number.isNaN(totalFollowers) ||
    Number.isNaN(followersGrowth) ||
    Number.isNaN(scheduledPosts)
  ) {
    return null
  }

  return {
    totalLikes,
    totalComments,
    totalViews,
    totalInteractions,
    totalImpressions,
    engagementRate,
    totalFollowers,
    followersGrowth,
    scheduledPosts,
    followerSource,
    fetchedAt: fetchedAt.toISOString(),
  }
}

export class AnalyticsSnapshotRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async getLatestOverview(
    userId: string,
    range: AnalyticsRange,
    maxAgeHours: number
  ): Promise<AnalyticsOverviewMetrics | null> {
    const maxAgeMs = maxAgeHours * 60 * 60 * 1000
    const cutoff = new Date(Date.now() - maxAgeMs)

    const snapshot = await this.prisma.instagramInsightSnapshot.findFirst({
      where: {
        scope: scopeForRange(range),
        fetchedAt: {
          gte: cutoff,
        },
        connection: {
          userId,
        },
      },
      orderBy: {
        fetchedAt: 'desc',
      },
    })

    if (!snapshot) {
      return null
    }

    return toOverviewMetrics(snapshot.payload, snapshot.fetchedAt)
  }

  async getPreviousOverview(userId: string, range: AnalyticsRange): Promise<AnalyticsOverviewMetrics | null> {
    const snapshots = await this.prisma.instagramInsightSnapshot.findMany({
      where: {
        scope: scopeForRange(range),
        connection: {
          userId,
        },
      },
      orderBy: {
        fetchedAt: 'desc',
      },
      take: 2,
    })

    if (snapshots.length < 2) {
      return null
    }

    return toOverviewMetrics(snapshots[1].payload, snapshots[1].fetchedAt)
  }

  async saveOverview(
    connectionId: string,
    range: AnalyticsRange,
    data: AnalyticsOverviewMetrics
  ): Promise<void> {
    await this.prisma.instagramInsightSnapshot.create({
      data: {
        connectionId,
        scope: scopeForRange(range),
        payload: data,
      },
    })
  }

  async listConnectedUserIds(): Promise<string[]> {
    const rows = await this.prisma.instagramConnection.findMany({
      where: {
        status: 'CONNECTED',
      },
      select: {
        userId: true,
      },
      distinct: ['userId'],
    })

    return rows.map((row) => row.userId)
  }
}
