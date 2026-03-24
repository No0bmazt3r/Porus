import { InstagramAnalyticsService } from '../instagram/instagram-analytics.service.js'
import {
  getRangeWindow,
  normalizeDayKey,
  toAxisLabel,
} from './analytics.utils.js'
import type {
  AnalyticsPerformancePointDto,
  AnalyticsPlatform,
  AnalyticsRange,
} from './analytics.types.js'

export class AnalyticsPerformanceService {
  constructor(private readonly instagramAnalyticsService: InstagramAnalyticsService) {}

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
    const buckets = new Map<
      string,
      {
        likes: number
        comments: number
        followers: number
        engagement: number
        impressions: number
        reach: number
      }
    >()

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
          if (!bucket) continue

          const impressionValue = Number(insights.impressions[i] ?? 0)
          const reachValue = Number(insights.reach[i] ?? 0)
          bucket.impressions += Number.isFinite(impressionValue) ? impressionValue : 0
          bucket.reach += Number.isFinite(reachValue) ? reachValue : 0
        }
      } catch {
        // Continue with other connections
      }

      try {
        const followerStats = await this.instagramAnalyticsService.getFollowerStats(
          userId,
          connection.igUserId
        )
        const perConnectionFollowers = new Map<string, number>()

        for (const dayKey of dayKeys) {
          perConnectionFollowers.set(dayKey, Number(followerStats.currentCount ?? 0))
        }

        for (const point of followerStats.followerGrowth) {
          const dayKey = normalizeDayKey(point.date)
          if (!perConnectionFollowers.has(dayKey)) continue

          const followerValue = Number(point.newFollowers ?? 0)
          if (!Number.isFinite(followerValue) || followerValue < 0) continue

          perConnectionFollowers.set(dayKey, followerValue)
        }

        for (const dayKey of dayKeys) {
          const bucket = buckets.get(dayKey)
          if (!bucket) continue
          bucket.followers += perConnectionFollowers.get(dayKey) ?? 0
        }
      } catch {
        // Skip demographics if unavailable
      }

      try {
        const media = await this.instagramAnalyticsService.listRecentMedia(
          userId,
          connection.igUserId,
          100
        )
        for (const post of media) {
          if (!post.timestamp) continue

          const publishedAt = new Date(post.timestamp)
          if (Number.isNaN(publishedAt.getTime()) || publishedAt < start || publishedAt > end) {
            continue
          }

          const dayKey = normalizeDayKey(publishedAt)
          const bucket = buckets.get(dayKey)
          if (!bucket) continue

          const likeValue = Number(post.like_count ?? 0)
          const commentValue = Number(post.comments_count ?? 0)
          bucket.likes += Number.isFinite(likeValue) ? likeValue : 0
          bucket.comments += Number.isFinite(commentValue) ? commentValue : 0
        }
      } catch {
        // Skip media if unavailable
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
      const engagement =
        bucket.impressions > 0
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
}
