import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { useAuthStore } from '@/stores/auth-store'
import { listLibraryItems, listMediaAssets } from '@/features/content-library/api/content-library.api'
import {
  cancelPlannerPost,
  getCalendarPosts,
  schedulePlannerPost,
} from '../api/content-planner.api'
import { type ScheduledPost } from '../types'

const gradientClasses = [
  'from-amber-200 to-orange-300',
  'from-purple-200 to-pink-300',
  'from-blue-200 to-indigo-300',
  'from-emerald-200 to-teal-300',
  'from-rose-200 to-red-300',
  'from-cyan-200 to-sky-300',
]

function titleFromFilename(filename: string): string {
  const withoutExt = filename.replace(/\.[^/.]+$/, '')
  return withoutExt
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function toPlannerPost(
  post: {
  id: string
  libraryItemId: string
  platform: string
  scheduledAt: string
  status: 'PENDING' | 'PROCESSING' | 'DONE' | 'FAILED' | 'CANCELLED'
  captionOverride: string | null
  },
  libraryMetaById: Map<string, { title: string; type: 'image' | 'video'; caption: string }>
): ScheduledPost {
  const date = new Date(post.scheduledAt)
  const meta = libraryMetaById.get(post.libraryItemId)

  return {
    id: post.id,
    title:
      post.captionOverride?.slice(0, 36) ||
      meta?.caption?.slice(0, 36) ||
      meta?.title ||
      `Post ${post.id.slice(0, 8)}`,
    time: format(date, 'hh:mm a'),
    platform: post.platform.toLowerCase() === 'instagram' ? 'Instagram' : 'Facebook',
    date,
    type: meta?.type ?? 'image',
    libraryItemId: post.libraryItemId,
    status: post.status,
  }
}

function parseTimeTo24Hour(timeLabel: string): { hours: number; minutes: number } {
  const [timePart, period] = timeLabel.split(' ')
  const [rawHour, rawMinute] = timePart.split(':')
  let hour = Number(rawHour)
  const minute = Number(rawMinute)

  if (period === 'PM' && hour !== 12) {
    hour += 12
  }

  if (period === 'AM' && hour === 12) {
    hour = 0
  }

  return { hours: hour, minutes: minute }
}

function combineDateAndTime(date: Date, timeLabel: string): Date {
  const merged = new Date(date)
  const { hours, minutes } = parseTimeTo24Hour(timeLabel)
  merged.setHours(hours, minutes, 0, 0)
  return merged
}

export function useContentPlanner() {
  const [view, setView] = useState<'month' | 'week'>('month')
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date())
  const [showNewPost, setShowNewPost] = useState(false)

  const queryClient = useQueryClient()
  const { auth } = useAuthStore()
  const userId = auth.user?.accountNo ?? 'ACC001'
  const plan: 'free' | 'pro' | 'enterprise' = 'free'

  const calendarQuery = useQuery({
    queryKey: [
      'content-planner',
      'calendar',
      userId,
      plan,
      currentMonth.getFullYear(),
      currentMonth.getMonth() + 1,
    ],
    queryFn: () =>
      getCalendarPosts(
        userId,
        plan,
        currentMonth.getFullYear(),
        currentMonth.getMonth() + 1
      ),
  })

  const libraryQuery = useQuery({
    queryKey: ['content-planner', 'library-meta', userId, plan],
    queryFn: async () => {
      const [libraries, assets] = await Promise.all([
        listLibraryItems(userId, plan),
        listMediaAssets(userId, plan),
      ])

      const assetsById = new Map(assets.data.map((asset) => [asset.id, asset]))
      const allMeta = libraries.data.map((item) => {
        const asset = assetsById.get(item.assetId)
        const mimeType = asset?.mimeType ?? 'image/jpeg'
        const seed = item.id.charCodeAt(item.id.length - 1) ?? 0
        const title = asset ? titleFromFilename(asset.filename) : `Content ${item.id.slice(0, 6)}`
        const caption = item.caption ?? ''
        const mediaType: 'image' | 'video' = mimeType.startsWith('video/')
          ? 'video'
          : 'image'

        return {
          id: item.id,
          title,
          caption,
          type: mediaType,
          gradient: gradientClasses[seed % gradientClasses.length],
          status: item.status,
        }
      })

      return {
        draftItems: allMeta.filter((item) => item.status === 'DRAFT'),
        libraryMetaById: new Map(
          allMeta.map((item) => [
            item.id,
            { title: item.title, type: item.type, caption: item.caption },
          ])
        ),
      }
    },
  })

  const scheduleMutation = useMutation({
    mutationFn: async (payload: {
      libraryItemId: string
      date: Date
      timeLabel: string
      captionOverride?: string
    }) => {
      const scheduledAt = combineDateAndTime(payload.date, payload.timeLabel)

      return schedulePlannerPost(userId, plan, {
        libraryItemId: payload.libraryItemId,
        platform: 'instagram',
        scheduledAt: scheduledAt.toISOString(),
        captionOverride: payload.captionOverride?.trim() || undefined,
      })
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['content-planner', 'calendar', userId] }),
        queryClient.invalidateQueries({ queryKey: ['content-planner', 'library-meta', userId] }),
        queryClient.invalidateQueries({ queryKey: ['content-library', 'items', userId] }),
      ])
    },
  })

  const cancelMutation = useMutation({
    mutationFn: (postId: string) => cancelPlannerPost(userId, plan, postId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['content-planner', 'calendar', userId] }),
        queryClient.invalidateQueries({ queryKey: ['content-library', 'items', userId] }),
      ])
    },
  })

  const libraryMetaById = libraryQuery.data?.libraryMetaById ?? new Map()
  const posts = (calendarQuery.data?.data ?? []).map((post) =>
    toPlannerPost(post, libraryMetaById)
  )

  const schedulePost = async (payload: {
    libraryItemId: string
    date: Date
    timeLabel: string
    captionOverride?: string
  }) => {
    await scheduleMutation.mutateAsync(payload)
    setShowNewPost(false)
  }

  const cancelPost = async (postId: string) => {
    await cancelMutation.mutateAsync(postId)
  }

  return {
    view,
    setView,
    currentMonth,
    setCurrentMonth,
    selectedDate,
    setSelectedDate,
    showNewPost,
    setShowNewPost,
    posts,
    draftItems: libraryQuery.data?.draftItems ?? [],
    isLoading: calendarQuery.isLoading,
    isScheduling: scheduleMutation.isPending,
    isCancelling: cancelMutation.isPending,
    schedulePost,
    cancelPost,
  }
}
