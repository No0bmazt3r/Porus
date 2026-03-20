import type { PrismaClient } from '@prisma/client'
import { env } from '../../shared/env.js'
import { InstagramAnalyticsService } from '../instagram/instagram-analytics.service.js'
import { AnalyticsMetricsService } from './analytics.metrics.service.js'
import { AnalyticsSnapshotRepository } from './analytics.snapshot.repository.js'
import type {
  AnalyticsOverviewDebug,
  AnalyticsOverviewDto,
  AnalyticsOverviewMetrics,
  AnalyticsRange,
  UpcomingPostDto,
} from './analytics.types.js'

function toPercentage(value: number): string {
  return `${value.toFixed(1)}%`
}

function calculateTrend(currentValue: number, previousValue: number): string {
  if (previousValue <= 0) {
    return '0%'
  }

  const trend = ((currentValue - previousValue) / previousValue) * 100
  const rounded = Math.round(trend)
  return `${rounded >= 0 ? '+' : ''}${rounded}%`
}

function formatOverview(
  current: AnalyticsOverviewMetrics,
  previous: AnalyticsOverviewMetrics | null,
  debug?: AnalyticsOverviewDebug
): AnalyticsOverviewDto {
  return {
    totalLikes: current.totalLikes.toLocaleString(),
    engagementRate: toPercentage(current.engagementRate),
    engagementTrend: previous ? calculateTrend(current.engagementRate, previous.engagementRate) : '0%',
    totalFollowers: current.totalFollowers.toLocaleString(),
    followersGrowth: `${current.followersGrowth >= 0 ? '+' : ''}${current.followersGrowth.toLocaleString()}`,
    scheduledPosts: current.scheduledPosts.toString(),
    lastUpdated: current.fetchedAt,
    ...(debug ? { debug } : {}),
  }
}

export class AnalyticsService {
  private readonly snapshotRepository: AnalyticsSnapshotRepository
  private readonly metricsService: AnalyticsMetricsService

  constructor(
    private readonly prisma: PrismaClient,
    private readonly instagramAnalyticsService: InstagramAnalyticsService
  ) {
    this.snapshotRepository = new AnalyticsSnapshotRepository(prisma)
    this.metricsService = new AnalyticsMetricsService(prisma, instagramAnalyticsService)
  }

  async getOverview(
    userId: string,
    range: AnalyticsRange,
    includeDebug = false
  ): Promise<AnalyticsOverviewDto> {
    const cached = await this.snapshotRepository.getLatestOverview(
      userId,
      range,
      env.ANALYTICS_SNAPSHOT_TTL_HOURS
    )

    if (cached) {
      if (cached.totalFollowers === 0) {
        return this.refreshOverview(userId, range, includeDebug)
      }

      const previous = await this.snapshotRepository.getPreviousOverview(userId, range)
      return formatOverview(
        cached,
        previous,
        includeDebug ? { followerSource: cached.followerSource } : undefined
      )
    }

    return this.refreshOverview(userId, range, includeDebug)
  }

  async refreshOverview(
    userId: string,
    range: AnalyticsRange,
    includeDebug = false
  ): Promise<AnalyticsOverviewDto> {
    const fresh = await this.metricsService.collectOverview(userId, range)
    const connections = await this.instagramAnalyticsService.listRawConnections(userId)
    const primaryConnection =
      connections.find((connection) => connection.isPrimary && connection.status === 'CONNECTED') ||
      connections.find((connection) => connection.status === 'CONNECTED')

    if (primaryConnection) {
      await this.snapshotRepository.saveOverview(primaryConnection.id, range, fresh)
    }

    const previous = await this.snapshotRepository.getPreviousOverview(userId, range)
    return formatOverview(
      fresh,
      previous,
      includeDebug ? { followerSource: fresh.followerSource } : undefined
    )
  }

  async getUpcomingPosts(userId: string): Promise<UpcomingPostDto[]> {
    const now = new Date()
    const futureDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

    const posts = await this.prisma.scheduledPost.findMany({
      where: {
        userId,
        status: 'PENDING',
        scheduledAt: {
          gte: now,
          lte: futureDate,
        },
      },
      orderBy: { scheduledAt: 'asc' },
      take: 6,
      include: {
        libraryItem: {
          select: {
            title: true,
          },
        },
      },
    })

    return posts.map((post) => ({
      id: post.id,
      title: post.libraryItem?.title || 'Untitled',
      date: post.scheduledAt.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
      platform: post.platform.charAt(0).toUpperCase() + post.platform.slice(1),
    }))
  }

  async refreshAllConnectedUsers() {
    const userIds = await this.snapshotRepository.listConnectedUserIds()

    for (const userId of userIds) {
      await Promise.allSettled([
        this.refreshOverview(userId, '7days'),
        this.refreshOverview(userId, 'monthly'),
      ])
    }

    return {
      processedUsers: userIds.length,
    }
  }
}
