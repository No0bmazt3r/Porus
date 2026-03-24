import { env } from '../../shared/env.js'
import type { 
  AnalyticsOverviewDebug, 
  AnalyticsOverviewDto, 
  AnalyticsOverviewMetrics, 
  AnalyticsRange 
} from './analytics.types.js'

export function normalizeDayKey(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) {
    return ''
  }
  return date.toISOString().slice(0, 10)
}

export function getRangeWindow(range: AnalyticsRange): { start: Date; end: Date; daysBack: number } {
  const daysBack = range === '7days' ? 7 : 30
  const end = new Date()
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - (daysBack - 1))
  return { start, end, daysBack }
}

export function toAxisLabel(dayKey: string): string {
  const parsed = new Date(dayKey)
  if (Number.isNaN(parsed.getTime())) {
    return dayKey
  }
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

export function toMediaUrlList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return []
  }
  return value
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter((item) => item.length > 0)
}

export function toPercentage(value: number): string {
  return `${value.toFixed(1)}%`
}

export function calculateTrend(currentValue: number, previousValue: number): string {
  if (previousValue <= 0) {
    return '0%'
  }
  const trend = ((currentValue - previousValue) / previousValue) * 100
  const rounded = Math.round(trend)
  return `${rounded >= 0 ? '+' : ''}${rounded}%`
}

export function formatOverview(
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

export function buildOverviewDebug(current: AnalyticsOverviewMetrics): AnalyticsOverviewDebug {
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
