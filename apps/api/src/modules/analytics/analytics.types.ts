export type AnalyticsRange = '7days' | 'monthly'

export type AnalyticsPlan = 'free' | 'pro' | 'enterprise'

export type AnalyticsPlatform = 'all' | 'instagram' | 'tiktok' | 'linkedin' | 'twitter' | 'facebook' | 'youtube'

export type FollowerSource = 'live' | 'fallback' | 'mixed' | 'none'

export type AnalyticsOverviewMetrics = {
  totalLikes: number
  totalComments: number
  totalViews: number
  totalInteractions: number
  totalImpressions: number
  engagementRate: number
  totalFollowers: number
  followersGrowth: number
  scheduledPosts: number
  followerSource: FollowerSource
  fetchedAt: string
}

export type AnalyticsOverviewDebug = {
  followerSource: FollowerSource
  engagement: {
    formula: string
    likes: number
    comments: number
    views: number
    interactions: number
    impressions: number
  }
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

export type AnalyticsTopPostDto = {
  id: string
  title: string
  platform: AnalyticsPlatform
  platformLabel: string
  thumbnailUrl?: string
  mediaCount?: number
  mediaType?: string
  likeCount: number
  commentCount: number
  viewCount: number
  interactionCount: number
  engagementRate: number
  permalink?: string
  postedAt: string
}

export type AnalyticsPerformancePointDto = {
  date: string
  label: string
  likes: number
  comments: number
  followers: number
  engagement: number
}
