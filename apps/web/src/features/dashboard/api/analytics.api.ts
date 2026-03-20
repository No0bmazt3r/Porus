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
  userId: string,
  plan: UserPlan,
  range: '7days' | 'monthly'
): Promise<OverviewStats> {
  const response = await apiClient.get(`/v1/analytics/overview/${range}`, {
    headers: {
      'x-user-id': userId,
      'x-user-plan': plan,
    },
  })
  return response.data.data
}

export async function getUpcomingPosts(userId: string, plan: UserPlan): Promise<UpcomingPost[]> {
  const response = await apiClient.get(`/v1/analytics/upcoming-posts`, {
    headers: {
      'x-user-id': userId,
      'x-user-plan': plan,
    },
  })
  return response.data.data
}

export interface AIInsightsSummary {
  topRecommendation: string
  bestPostingTime: string
  engagementTrend: string
}

export async function getInsightsSummary(
  userId: string,
  plan: UserPlan,
  range: '7days' | '30days' = '7days'
): Promise<{ data: AIInsightsSummary; confidence: number }> {
  const response = await apiClient.get(`/v1/analytics/insights/${range}/summary`, {
    params: { plan },
    headers: {
      'x-user-id': userId,
      'x-user-plan': plan,
    },
  })
  return response.data
}
