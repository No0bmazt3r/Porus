import { z } from 'zod'
import { getApiBaseUrl } from '@/lib/api-base-url'

const scheduledPostSchema = z.object({
  id: z.string(),
  userId: z.string(),
  libraryItemId: z.string(),
  platform: z.string(),
  hasMusic: z.boolean().default(false),
  captionOverride: z.string().nullable(),
  scheduledAt: z.string(),
  status: z.enum(['PENDING', 'PROCESSING', 'NOTIFIED', 'DONE', 'FAILED', 'CANCELLED']),
  jobId: z.string().nullable(),
  notifiedAt: z.string().nullable(),
  publishedAt: z.string().nullable(),
  errorMessage: z.string().nullable(),
  attemptCount: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
  instagramPostId: z.string().nullable(),
})

const listCalendarResponseSchema = z.object({
  data: z.array(scheduledPostSchema),
})

const singlePostResponseSchema = z.object({
  data: scheduledPostSchema,
})

const postStatusResponseSchema = z.object({
  data: scheduledPostSchema.extend({
    liveQueueStatus: z
      .enum(['waiting', 'delayed', 'active', 'completed', 'failed'])
      .nullable(),
  }),
})

export type ScheduledPostRecord = z.infer<typeof scheduledPostSchema>

function getAuthHeaders(userId: string, plan: 'free' | 'pro' | 'enterprise') {
  return {
    'Content-Type': 'application/json',
    'x-user-id': userId,
    'x-user-plan': plan,
  }
}

export async function getCalendarPosts(
  userId: string,
  plan: 'free' | 'pro' | 'enterprise',
  year: number,
  month: number,
  timeZone?: string
) {
  const url = new URL(`${getApiBaseUrl()}/v1/planner/calendar`)
  url.searchParams.set('year', String(year))
  url.searchParams.set('month', String(month))
  if (timeZone) {
    url.searchParams.set('timeZone', timeZone)
  }

  const response = await fetch(url.toString(), {
    headers: getAuthHeaders(userId, plan),
  })

  if (!response.ok) {
    throw new Error('Failed to fetch planner calendar')
  }

  return listCalendarResponseSchema.parse(await response.json())
}

export async function schedulePlannerPost(
  userId: string,
  plan: 'free' | 'pro' | 'enterprise',
  payload: {
    libraryItemId: string
    platform: 'instagram'
    scheduledAt: string
    hasMusic?: boolean
    captionOverride?: string
    timeZone?: string
  }
) {
  const response = await fetch(`${getApiBaseUrl()}/v1/planner/schedule`, {
    method: 'POST',
    headers: getAuthHeaders(userId, plan),
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error('Failed to schedule post')
  }

  return singlePostResponseSchema.parse(await response.json())
}

export async function reschedulePlannerPost(
  userId: string,
  plan: 'free' | 'pro' | 'enterprise',
  postId: string,
  scheduledAt: string,
  timeZone?: string
) {
  const response = await fetch(`${getApiBaseUrl()}/v1/planner/${encodeURIComponent(postId)}/reschedule`, {
    method: 'PATCH',
    headers: getAuthHeaders(userId, plan),
    body: JSON.stringify({
      scheduledAt,
      ...(timeZone ? { timeZone } : {}),
    }),
  })

  if (!response.ok) {
    throw new Error('Failed to reschedule post')
  }

  return singlePostResponseSchema.parse(await response.json())
}

export async function cancelPlannerPost(
  userId: string,
  plan: 'free' | 'pro' | 'enterprise',
  postId: string
) {
  const response = await fetch(`${getApiBaseUrl()}/v1/planner/${encodeURIComponent(postId)}`, {
    method: 'DELETE',
    headers: getAuthHeaders(userId, plan),
  })

  if (!response.ok) {
    throw new Error('Failed to cancel post')
  }
}

export async function getPlannerPostStatus(
  userId: string,
  plan: 'free' | 'pro' | 'enterprise',
  postId: string
) {
  const response = await fetch(`${getApiBaseUrl()}/v1/planner/${encodeURIComponent(postId)}/status`, {
    headers: getAuthHeaders(userId, plan),
  })

  if (!response.ok) {
    throw new Error('Failed to fetch post status')
  }

  return postStatusResponseSchema.parse(await response.json())
}
