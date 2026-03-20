import type { PrismaClient } from '@prisma/client'
import { InstagramAnalyticsService } from '../instagram/instagram-analytics.service.js'
import type { AnalyticsOverviewMetrics, AnalyticsRange, FollowerSource } from './analytics.types.js'

export class AnalyticsMetricsService {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly instagramAnalyticsService: InstagramAnalyticsService
  ) {}

  async collectOverview(userId: string, range: AnalyticsRange): Promise<AnalyticsOverviewMetrics> {
    const now = new Date()
    const daysBack = range === '7days' ? 7 : 30
    const rangeStartTs = Date.now() - daysBack * 24 * 60 * 60 * 1000
    const futureDate = new Date(now.getTime() + daysBack * 24 * 60 * 60 * 1000)

    const scheduledPosts = await this.prisma.scheduledPost.count({
      where: {
        userId,
        status: 'PENDING',
        scheduledAt: {
          gte: now,
          lte: futureDate,
        },
      },
    })

    let totalLikes = 0
    let totalReach = 0
    let totalImpressions = 0
    let totalFollowers = 0
    let followersGrowth = 0
    let followerLiveSourceCount = 0
    let followerFallbackSourceCount = 0

    const connections = await this.instagramAnalyticsService.listRawConnections(userId)
    const activeConnections = connections.filter((connection) => connection.status === 'CONNECTED')

    for (const connection of activeConnections) {
      const storedFollowerCount = Number(connection.followersCount ?? 0)

      try {
        const followerStats = await this.instagramAnalyticsService.getFollowerStats(userId, connection.igUserId)
        const liveFollowerCount = Number(followerStats.currentCount ?? 0)

        if (liveFollowerCount > 0) {
          followerLiveSourceCount += 1
          totalFollowers += liveFollowerCount
        } else {
          followerFallbackSourceCount += 1
          totalFollowers += storedFollowerCount
        }

        const followerSeries = followerStats.followerGrowth
          .map((point) => Number(point.newFollowers))
          .filter((value) => Number.isFinite(value))

        const growth =
          followerSeries.length >= 2
            ? followerSeries[followerSeries.length - 1] - followerSeries[0]
            : 0

        followersGrowth += growth
      } catch {
        followerFallbackSourceCount += 1
        totalFollowers += storedFollowerCount
      }

      try {
        const media = await this.instagramAnalyticsService
          .listRecentMedia(userId, connection.igUserId, 50)
          .catch(() => [])

        if (Array.isArray(media)) {
          const likesInRange = media
            .filter((item) => item.timestamp && new Date(item.timestamp).getTime() >= rangeStartTs)
            .reduce((sum, item) => sum + Number(item.like_count ?? 0), 0)

          totalLikes += likesInRange
        }

        const period = range === '7days' ? 'week' : 'days_28'
        const insights = await this.instagramAnalyticsService.getAccountInsights(
          userId,
          connection.igUserId,
          period
        )

        totalImpressions += insights.impressions.reduce((sum, value) => sum + Number(value), 0)
        totalReach += insights.reach.reduce((sum, value) => sum + Number(value), 0)
      } catch {
        continue
      }
    }

    const engagementRate = totalImpressions > 0 ? (totalReach / totalImpressions) * 100 : 0
    let followerSource: FollowerSource = 'none'
    if (followerLiveSourceCount > 0 && followerFallbackSourceCount > 0) {
      followerSource = 'mixed'
    } else if (followerLiveSourceCount > 0) {
      followerSource = 'live'
    } else if (followerFallbackSourceCount > 0) {
      followerSource = 'fallback'
    }

    return {
      totalLikes,
      engagementRate,
      totalFollowers,
      followersGrowth,
      scheduledPosts,
      followerSource,
      fetchedAt: new Date().toISOString(),
    }
  }
}
