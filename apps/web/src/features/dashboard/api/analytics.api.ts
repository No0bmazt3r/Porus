import { apiClient } from '@/lib/api-client'

export interface OverviewStats {
  totalLikes: string
  engagementRate: string
  engagementTrend: string
  followersGrowth: string
  scheduledPosts: string
}

export interface UpcomingPost {
  id: string
  title: string
  platform: string
  scheduledAt: string
  imageUrl?: string
}

export async function getOverviewStats(range: '7days' | 'monthly'): Promise<OverviewStats> {
  const response = await apiClient.get(`/v1/analytics/overview/${range}`)
  return response.data.data
}

export async function getUpcomingPosts(): Promise<UpcomingPost[]> {
  const response = await apiClient.get(`/v1/analytics/upcoming-posts`)
  return response.data.data
}
