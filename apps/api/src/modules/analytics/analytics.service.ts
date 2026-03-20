import type { PrismaClient } from '@prisma/client'
import { env } from '../../shared/env.js'
import { InstagramAnalyticsService } from '../instagram/instagram-analytics.service.js'
import { AnalyticsMetricsService } from './analytics.metrics.service.js'
import { AnalyticsSnapshotRepository } from './analytics.snapshot.repository.js'
import type {
  AnalyticsPerformancePointDto,
  AnalyticsPlatform,
  AnalyticsPlan,
  AnalyticsOverviewDebug,
  AnalyticsOverviewDto,
  AnalyticsOverviewMetrics,
  AnalyticsRange,
  AnalyticsTopPostDto,
  UpcomingPostDto,
} from './analytics.types.js'

function normalizeDayKey(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return date.toISOString().slice(0, 10)
}

function getRangeWindow(range: AnalyticsRange): { start: Date; end: Date; daysBack: number } {
  const daysBack = range === '7days' ? 7 : 30
  const end = new Date()
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - (daysBack - 1))

  return { start, end, daysBack }
}

function toAxisLabel(dayKey: string): string {
  const parsed = new Date(dayKey)
  if (Number.isNaN(parsed.getTime())) {
    return dayKey
  }

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

function toMediaUrlList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return []
  }

  return value
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter((item) => item.length > 0)
}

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
  const hasCurrentEngagement = current.engagementRate > 0
  const previousEngagement = previous?.engagementRate ?? 0
  const hasPreviousEngagement = previousEngagement > 0

  const effectiveEngagementRate = hasCurrentEngagement
    ? current.engagementRate
    : hasPreviousEngagement
      ? previousEngagement
      : env.ANALYTICS_ENGAGEMENT_FALLBACK_PERCENT

  const effectiveEngagementTrend =
    hasCurrentEngagement && hasPreviousEngagement
      ? calculateTrend(current.engagementRate, previousEngagement)
      : '0%'

  return {
    totalLikes: current.totalLikes.toLocaleString(),
    engagementRate: toPercentage(effectiveEngagementRate),
    engagementTrend: effectiveEngagementTrend,
    totalFollowers: current.totalFollowers.toLocaleString(),
    followersGrowth: `${current.followersGrowth >= 0 ? '+' : ''}${current.followersGrowth.toLocaleString()}`,
    scheduledPosts: current.scheduledPosts.toString(),
    lastUpdated: current.fetchedAt,
    ...(debug ? { debug } : {}),
  }
}

function buildOverviewDebug(current: AnalyticsOverviewMetrics): AnalyticsOverviewDebug {
  return {
    followerSource: current.followerSource,
    engagement: {
      formula: '(likes + comments + views) / impressions * 100',
      likes: current.totalLikes,
      comments: current.totalComments,
      views: current.totalViews,
      interactions: current.totalInteractions,
      impressions: current.totalImpressions,
    },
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

  private getOverviewSnapshotTtlHours(plan: AnalyticsPlan): number {
    if (plan === 'enterprise') {
      return 0
    }

    if (plan === 'pro') {
      return 3
    }

    return Math.max(env.ANALYTICS_SNAPSHOT_TTL_HOURS, 6)
  }

  async getOverview(
    userId: string,
    range: AnalyticsRange,
    plan: AnalyticsPlan,
    includeDebug = false
  ): Promise<AnalyticsOverviewDto> {
    const ttlHours = this.getOverviewSnapshotTtlHours(plan)
    const cached = await this.snapshotRepository.getLatestOverview(
      userId,
      range,
      ttlHours
    )

    if (cached) {
      if (cached.totalFollowers === 0) {
        return this.refreshOverview(userId, range, includeDebug)
      }

      const previous = await this.snapshotRepository.getPreviousOverview(userId, range)
      return formatOverview(
        cached,
        previous,
        includeDebug ? buildOverviewDebug(cached) : undefined
      )
    }

    // Enterprise uses live mode. If live refresh fails, return latest snapshot as fallback.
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
      connections.find((connection) => connection.isPrimary && connection.status === 'CONNECTED') ||
      connections.find((connection) => connection.status === 'CONNECTED')

    if (primaryConnection) {
      await this.snapshotRepository.saveOverview(primaryConnection.id, range, fresh)
    }

    const previous = await this.snapshotRepository.getPreviousOverview(userId, range)
    return formatOverview(
      fresh,
      previous,
      includeDebug ? buildOverviewDebug(fresh) : undefined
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

  async getTopPosts(
    userId: string,
    range: AnalyticsRange,
    platform: AnalyticsPlatform = 'all'
  ): Promise<AnalyticsTopPostDto[]> {
    const { start: since } = getRangeWindow(range)
    const normalizedPlatform = platform.toLowerCase()

    const posts = await this.prisma.instagramPost.findMany({
      where: {
        connection: {
          userId,
          status: 'CONNECTED',
        },
        status: 'POSTED',
        postedAt: {
          gte: since,
        },
      },
      select: {
        id: true,
        caption: true,
        mediaUrls: true,
        instagramMediaId: true,
        instagramPermalink: true,
        postedAt: true,
      },
      orderBy: {
        postedAt: 'desc',
      },
      take: 30,
    })

    const mediaIds = posts
      .map((post) => post.instagramMediaId)
      .filter((value): value is string => Boolean(value))

    const snapshots = mediaIds.length
      ? await this.prisma.instagramInsightSnapshot.findMany({
          where: {
            connection: {
              userId,
            },
            scope: 'post',
            mediaId: {
              in: mediaIds,
            },
          },
          select: {
            mediaId: true,
            payload: true,
            fetchedAt: true,
          },
          orderBy: {
            fetchedAt: 'desc',
          },
        })
      : []

    const latestSnapshotByMediaId = new Map<string, { payload: unknown; fetchedAt: Date }>()
    for (const snapshot of snapshots) {
      if (!snapshot.mediaId || latestSnapshotByMediaId.has(snapshot.mediaId)) {
        continue
      }

      latestSnapshotByMediaId.set(snapshot.mediaId, {
        payload: snapshot.payload,
        fetchedAt: snapshot.fetchedAt,
      })
    }

    const topPosts = posts
      .map<AnalyticsTopPostDto | null>((post) => {
        const mediaId = post.instagramMediaId ?? ''
        const snapshot = latestSnapshotByMediaId.get(mediaId)
        const payload = snapshot?.payload as Record<string, unknown> | undefined

        const likeCount = Number(payload?.likeCount ?? 0)
        const commentCount = Number(payload?.commentCount ?? 0)
        const snapshotViews = Number(payload?.videoViews ?? 0)
        const impressions = Number(payload?.impressions ?? 0)
        const interactionsFromSnapshot = Number(payload?.engagement ?? 0)
        const interactionCount = Number.isFinite(interactionsFromSnapshot) && interactionsFromSnapshot > 0
          ? interactionsFromSnapshot
          : likeCount + commentCount + snapshotViews

        const engagementRate = impressions > 0
          ? (interactionCount / impressions) * 100
          : 0

        const title = post.caption?.trim().slice(0, 80) || 'Untitled Post'
        const mappedPlatform: AnalyticsPlatform = 'instagram'
        const mediaUrls = toMediaUrlList(post.mediaUrls)
        const thumbnailUrl = mediaUrls[0]

        if (normalizedPlatform !== 'all' && normalizedPlatform !== mappedPlatform) {
          return null
        }

        return {
          id: post.id,
          title,
          platform: mappedPlatform,
          platformLabel: 'Instagram',
          thumbnailUrl,
          mediaCount: mediaUrls.length,
          likeCount: Number.isFinite(likeCount) ? likeCount : 0,
          commentCount: Number.isFinite(commentCount) ? commentCount : 0,
          viewCount: Number.isFinite(snapshotViews) ? snapshotViews : 0,
          interactionCount: Number.isFinite(interactionCount) ? interactionCount : 0,
          engagementRate: Number.isFinite(engagementRate) ? engagementRate : 0,
          permalink: post.instagramPermalink ?? undefined,
          postedAt: (post.postedAt ?? snapshot?.fetchedAt ?? new Date()).toISOString(),
        }
      })
      .filter((item): item is AnalyticsTopPostDto => item !== null)
      .sort((a, b) => b.interactionCount - a.interactionCount)
      .slice(0, 8)

    if (topPosts.length > 0) {
      return topPosts
    }

    if (normalizedPlatform !== 'all' && normalizedPlatform !== 'instagram') {
      return []
    }

    const connections = await this.instagramAnalyticsService.listRawConnections(userId)
    const connected = connections.filter((connection) => connection.status === 'CONNECTED')
    const liveRows: AnalyticsTopPostDto[] = []

    for (const connection of connected) {
      try {
        const media = await this.instagramAnalyticsService.listRecentMedia(userId, connection.igUserId, 100)
        for (const item of media) {
          if (!item.timestamp) {
            continue
          }

          const publishedAt = new Date(item.timestamp)
          if (Number.isNaN(publishedAt.getTime()) || publishedAt < since) {
            continue
          }

          const likeCount = Number(item.like_count ?? 0)
          const commentCount = Number(item.comments_count ?? 0)
          const interactionCount = likeCount + commentCount

          liveRows.push({
            id: `${connection.id}:${item.id}`,
            title: `Instagram ${item.media_type.toLowerCase().replace('_', ' ')}`,
            platform: 'instagram',
            platformLabel: 'Instagram',
            thumbnailUrl: item.thumbnail_url ?? item.media_url,
            mediaCount: 1,
            likeCount,
            commentCount,
            viewCount: 0,
            interactionCount,
            engagementRate: 0,
            permalink: item.permalink,
            postedAt: publishedAt.toISOString(),
          })
        }
      } catch {
        continue
      }
    }

    return liveRows
      .sort((a, b) => b.interactionCount - a.interactionCount)
      .slice(0, 8)
  }

  async getPerformance(
    userId: string,
    range: AnalyticsRange,
    platform: AnalyticsPlatform = 'all'
  ): Promise<AnalyticsPerformancePointDto[]> {
    const normalizedPlatform = platform.toLowerCase()
    if (normalizedPlatform !== 'all' && normalizedPlatform !== 'instagram') {
      return []
    }

    const { start, end, daysBack } = getRangeWindow(range)
    const dayKeys: string[] = []
    const buckets = new Map<string, { likes: number; comments: number; followers: number; engagement: number; impressions: number; reach: number }>()

    for (let index = 0; index < daysBack; index += 1) {
      const day = new Date(start)
      day.setDate(start.getDate() + index)
      const key = normalizeDayKey(day)
      dayKeys.push(key)
      buckets.set(key, {
        likes: 0,
        comments: 0,
        followers: 0,
        engagement: 0,
        impressions: 0,
        reach: 0,
      })
    }

    const connections = await this.instagramAnalyticsService.listRawConnections(userId)
    const connected = connections.filter((connection) => connection.status === 'CONNECTED')

    for (const connection of connected) {
      try {
        const insights = await this.instagramAnalyticsService.getAccountInsights(
          userId,
          connection.igUserId,
          'day',
          start.toISOString(),
          end.toISOString()
        )

        for (let i = 0; i < insights.dates.length; i += 1) {
          const dayKey = normalizeDayKey(insights.dates[i])
          const bucket = buckets.get(dayKey)
          if (!bucket) {
            continue
          }

          const impressionValue = Number(insights.impressions[i] ?? 0)
          const reachValue = Number(insights.reach[i] ?? 0)
          bucket.impressions += Number.isFinite(impressionValue) ? impressionValue : 0
          bucket.reach += Number.isFinite(reachValue) ? reachValue : 0
        }
      } catch {
        // Keep partial performance data from other connected accounts.
      }

      try {
        const followerStats = await this.instagramAnalyticsService.getFollowerStats(userId, connection.igUserId)
        const perConnectionFollowers = new Map<string, number>()

        for (const dayKey of dayKeys) {
          perConnectionFollowers.set(dayKey, Number(followerStats.currentCount ?? 0))
        }

        for (const point of followerStats.followerGrowth) {
          const dayKey = normalizeDayKey(point.date)
          if (!perConnectionFollowers.has(dayKey)) {
            continue
          }

          const followerValue = Number(point.newFollowers ?? 0)
          if (!Number.isFinite(followerValue) || followerValue < 0) {
            continue
          }

          perConnectionFollowers.set(dayKey, followerValue)
        }

        for (const dayKey of dayKeys) {
          const bucket = buckets.get(dayKey)
          if (!bucket) {
            continue
          }

          bucket.followers += perConnectionFollowers.get(dayKey) ?? 0
        }
      } catch {
        // Followers metric can be unavailable depending on account permissions.
      }

      try {
        const media = await this.instagramAnalyticsService.listRecentMedia(userId, connection.igUserId, 100)
        for (const post of media) {
          if (!post.timestamp) {
            continue
          }

          const publishedAt = new Date(post.timestamp)
          if (Number.isNaN(publishedAt.getTime()) || publishedAt < start || publishedAt > end) {
            continue
          }

          const dayKey = normalizeDayKey(publishedAt)
          const bucket = buckets.get(dayKey)
          if (!bucket) {
            continue
          }

          const likeValue = Number(post.like_count ?? 0)
          const commentValue = Number(post.comments_count ?? 0)
          bucket.likes += Number.isFinite(likeValue) ? likeValue : 0
          bucket.comments += Number.isFinite(commentValue) ? commentValue : 0
        }
      } catch {
        // Recent media is optional; continue with account insights only.
      }
    }

    return dayKeys.map((dayKey) => {
      const bucket = buckets.get(dayKey) ?? {
        likes: 0,
        comments: 0,
        followers: 0,
        engagement: 0,
        impressions: 0,
        reach: 0,
      }
      const interactionCount = bucket.likes + bucket.comments + bucket.reach
      const engagement = bucket.impressions > 0
        ? Number(((interactionCount / bucket.impressions) * 100).toFixed(2))
        : interactionCount

      return {
        date: dayKey,
        label: toAxisLabel(dayKey),
        likes: bucket.likes,
        comments: bucket.comments,
        followers: bucket.followers,
        engagement,
      }
    })

  }

  getMetricsService(): AnalyticsMetricsService {
    return this.metricsService
  }
}
