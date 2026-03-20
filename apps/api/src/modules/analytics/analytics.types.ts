export type AnalyticsRange = '7days' | 'monthly'

export type FollowerSource = 'live' | 'fallback' | 'mixed' | 'none'

export type AnalyticsOverviewMetrics = {
  totalLikes: number
  engagementRate: number
  totalFollowers: number
  followersGrowth: number
  scheduledPosts: number
  followerSource: FollowerSource
  fetchedAt: string
}

export type AnalyticsOverviewDebug = {
  followerSource: FollowerSource
}

export type AnalyticsOverviewDto = {
  totalLikes: string
  engagementRate: string
  engagementTrend: string
  totalFollowers: string
  followersGrowth: string
  scheduledPosts: string
  lastUpdated: string
  debug?: AnalyticsOverviewDebug
}

export type UpcomingPostDto = {
  id: string
  title: string
  date: string
  platform: string
}
