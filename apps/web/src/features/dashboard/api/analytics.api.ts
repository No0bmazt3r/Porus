import { apiClient } from '@/lib/api-client'

export interface OverviewStats {
  totalLikes: string
  engagementRate: string
  engagementTrend: string
  totalFollowers?: string
  followersGrowth: string
  scheduledPosts: string
  lastUpdated?: string
}

export interface UpcomingPost {
  id: string
  title: string
  platform: string
  date: string
}

type UserPlan = 'free' | 'pro' | 'enterprise'

export async function getOverviewStats(
  range: '7days' | 'monthly'
): Promise<OverviewStats> {
  const response = await apiClient.get(`/v1/analytics/overview/${range}`)
  return response.data.data
}

export async function getUpcomingPosts(): Promise<UpcomingPost[]> {
  const response = await apiClient.get(`/v1/analytics/upcoming-posts`)
  return response.data.data
}

export interface AIInsightsSummary {
  topRecommendation: string
  bestPostingTime: string
  engagementTrend: string
}

export type AnalyticsPlatform =
  | 'all'
  | 'instagram'
  | 'tiktok'
  | 'linkedin'
  | 'twitter'
  | 'facebook'
  | 'youtube'
  | 'bluesky'
  | 'mastodon'
  | 'reddit'
  | 'tumblr'
  | 'pinterest'
  | 'threads'
  | 'bluesky'
  | 'mastodon'
  | 'reddit'

export interface TopPost {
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

export interface PerformancePoint {
  date: string
  label: string
  likes: number
  comments: number
  followers: number
  engagement: number
}

export async function getInsightsSummary(
  plan: UserPlan,
  range: '7days' | '30days' = '7days'
): Promise<{ data: AIInsightsSummary; confidence: number }> {
  const response = await apiClient.get(`/v1/analytics/insights/${range}/summary`, {
    params: { plan },
  })
  return response.data
}

export async function getTopPosts(
  range: '7days' | 'monthly',
  platform: AnalyticsPlatform = 'all'
): Promise<TopPost[]> {
  const response = await apiClient.get(`/v1/analytics/top-posts`, {
    params: {
      range,
      platform,
    },
  })

  return response.data.data
}

export async function getPerformanceSeries(
  range: '7days' | 'monthly',
  platform: AnalyticsPlatform = 'all'
): Promise<PerformancePoint[]> {
  const response = await apiClient.get(`/v1/analytics/performance`, {
    params: {
      range,
      platform,
    },
  })

  return response.data.data
}
