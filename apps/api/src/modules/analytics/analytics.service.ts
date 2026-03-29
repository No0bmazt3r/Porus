import type { PrismaClient } from '@prisma/client'
import { InstagramAnalyticsService } from '../instagram/instagram-analytics.service.js'
import { AnalyticsMetricsService } from './analytics.metrics.service.js'
import { AnalyticsSnapshotRepository } from './analytics.snapshot.repository.js'
import { AnalyticsPerformanceService } from './analytics.performance.service.js'
import { AnalyticsContentService } from './analytics.content.service.js'
import { formatOverview, buildOverviewDebug } from './analytics.utils.js'
import type {
  AnalyticsPerformancePointDto,
  AnalyticsPlatform,
  AnalyticsPlan,
  AnalyticsOverviewDto,
  AnalyticsRange,
  AnalyticsTopPostDto,
  UpcomingPostDto,
} from './analytics.types.js'

/**
 * AnalyticsService - Main entry point for the Analytics module.
 * Following the Facade pattern, it orchestrates specialized services
 * to provide a unified API for the controllers.
 */
export class AnalyticsService {
  private readonly snapshotRepository: AnalyticsSnapshotRepository
  private readonly metricsService: AnalyticsMetricsService
  private readonly performanceService: AnalyticsPerformanceService
  private readonly contentService: AnalyticsContentService

  constructor(
    private readonly prisma: PrismaClient,
    private readonly instagramAnalyticsService: InstagramAnalyticsService
  ) {
    this.snapshotRepository = new AnalyticsSnapshotRepository(prisma)
    this.metricsService = new AnalyticsMetricsService(prisma, instagramAnalyticsService)
    this.performanceService = new AnalyticsPerformanceService(instagramAnalyticsService)
    this.contentService = new AnalyticsContentService(prisma, instagramAnalyticsService)
  }

  // --- Overview & Lifecycle ---

  private getOverviewSnapshotTtlHours(plan: AnalyticsPlan): number {
    if (plan === 'enterprise') return 0
    if (plan === 'pro') return 3
    return 6
  }

  async getOverview(
    userId: string,
    range: AnalyticsRange,
    plan: AnalyticsPlan,
    includeDebug = false
  ): Promise<AnalyticsOverviewDto> {
    const ttlHours = this.getOverviewSnapshotTtlHours(plan)
    const cached = await this.snapshotRepository.getLatestOverview(userId, range, ttlHours)

    if (cached) {
      if (cached.totalFollowers === 0) {
        return this.refreshOverview(userId, range, includeDebug)
      }
      const previous = await this.snapshotRepository.getPreviousOverview(userId, range)
      return formatOverview(cached, previous, includeDebug ? buildOverviewDebug(cached) : undefined)
    }

    if (plan === 'enterprise') {
      try {
        return await this.refreshOverview(userId, range, includeDebug)
      } catch {
        const fallback = await this.snapshotRepository.getLatestOverview(userId, range, 24 * 30)
        if (fallback) {
          const previous = await this.snapshotRepository.getPreviousOverview(userId, range)
          return formatOverview(
            fallback,
            previous,
            includeDebug ? buildOverviewDebug(fallback) : undefined
          )
        }
        throw new Error('Unable to fetch live analytics overview')
      }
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
      connections.find((c) => c.isPrimary && c.status === 'CONNECTED') ||
      connections.find((c) => c.status === 'CONNECTED')

    if (primaryConnection) {
      await this.snapshotRepository.saveOverview(primaryConnection.id, range, fresh)
    }

    const previous = await this.snapshotRepository.getPreviousOverview(userId, range)
    return formatOverview(fresh, previous, includeDebug ? buildOverviewDebug(fresh) : undefined)
  }

  async refreshAllConnectedUsers() {
    const userIds = await this.snapshotRepository.listConnectedUserIds()
    for (const userId of userIds) {
      await Promise.allSettled([
        this.refreshOverview(userId, '7days'),
        this.refreshOverview(userId, 'monthly'),
        this.refreshPostInsights(userId),
      ])
    }
    return { processedUsers: userIds.length }
  }

  private async refreshPostInsights(userId: string): Promise<void> {
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

    const posts = await this.prisma.instagramPost.findMany({
      where: {
        connection: { userId, status: 'CONNECTED' },
        status: 'POSTED',
        postedAt: { gte: since },
        instagramMediaId: { not: null },
      },
      select: {
        instagramMediaId: true,
        mediaType: true,
        connection: { select: { igUserId: true } },
      },
      take: 50,
    })

    if (posts.length === 0) return

    const mediaIds = posts.map((p) => p.instagramMediaId).filter((id): id is string => Boolean(id))
    const recentCutoff = new Date(Date.now() - 12 * 60 * 60 * 1000)

    const alreadySynced = await this.prisma.instagramInsightSnapshot.findMany({
      where: {
        connection: { userId },
        scope: 'post',
        mediaId: { in: mediaIds },
        fetchedAt: { gte: recentCutoff },
      },
      select: { mediaId: true },
    })

    const syncedIds = new Set(alreadySynced.map((s: { mediaId: string | null }) => s.mediaId))

    for (const post of posts) {
      if (!post.instagramMediaId || syncedIds.has(post.instagramMediaId)) continue
      try {
        await this.instagramAnalyticsService.getPostInsights(
          userId,
          post.connection.igUserId,
          post.instagramMediaId,
          post.mediaType
        )
      } catch {
        // skip individual failures to not block the rest
      }
    }
  }

  // --- Delegated Methods ---

  async getUpcomingPosts(userId: string): Promise<UpcomingPostDto[]> {
    return this.contentService.getUpcomingPosts(userId)
  }

  async getTopPosts(
    userId: string,
    range: AnalyticsRange,
    platform: AnalyticsPlatform = 'all'
  ): Promise<AnalyticsTopPostDto[]> {
    return this.contentService.getTopPosts(userId, range, platform)
  }

  async getPerformance(
    userId: string,
    range: AnalyticsRange,
    platform: AnalyticsPlatform = 'all'
  ): Promise<AnalyticsPerformancePointDto[]> {
    return this.performanceService.getPerformance(userId, range, platform)
  }

  getMetricsService(): AnalyticsMetricsService {
    return this.metricsService
  }
}
