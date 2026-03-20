import { getApiBaseUrl } from '@/lib/api-base-url'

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
  date: string
}

function getAuthHeaders(userId: string, plan: 'free' | 'pro' | 'enterprise') {
  return {
    'Content-Type': 'application/json',
    'x-user-id': userId,
    'x-user-plan': plan,
  }
}

async function throwIfNotOk(response: Response, fallbackMessage: string) {
  if (response.ok) return

  let message = fallbackMessage
  try {
    const payload = (await response.json()) as { message?: string; error?: string }
    if (typeof payload.message === 'string' && payload.message.trim().length > 0) {
      message = payload.message
    } else if (typeof payload.error === 'string' && payload.error.trim().length > 0) {
      message = payload.error
    }
  } catch {
    message = `${fallbackMessage} (${response.status})`
  }

  throw new Error(message)
}

export async function getOverviewStats(
  userId: string,
  plan: 'free' | 'pro' | 'enterprise',
  range: '7days' | 'monthly'
): Promise<OverviewStats> {
  const response = await fetch(`${getApiBaseUrl()}/v1/analytics/overview/${range}`, {
    headers: getAuthHeaders(userId, plan),
  })

  await throwIfNotOk(response, 'Failed to fetch analytics overview')
  const data = await response.json()
  return data.data
}

export async function getUpcomingPosts(
  userId: string,
  plan: 'free' | 'pro' | 'enterprise'
): Promise<UpcomingPost[]> {
  const response = await fetch(`${getApiBaseUrl()}/v1/analytics/upcoming-posts`, {
    headers: getAuthHeaders(userId, plan),
  })

  await throwIfNotOk(response, 'Failed to fetch upcoming posts')
  const data = await response.json()
  return data.data
}
