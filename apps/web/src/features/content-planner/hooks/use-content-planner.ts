import { useState, useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { useAuthStore } from '@/stores/auth-store'
import { useIntegrationsCatalog } from '@/features/settings/integrations/hooks/use-integrations-catalog'
import { listLibraryItems, listMediaAssets } from '@/features/content-library/api/content-library.api'
import {
  cancelPlannerPost,
  getCalendarPosts,
  schedulePlannerPost,
} from '../api/content-planner.api'
import { type ScheduledPost } from '../types'

function normalizePlatformDisplay(platform: string): ScheduledPost['platform'] {
  const p = platform.trim().toLowerCase()
  if (p === 'instagram') return 'Instagram'
  if (p === 'tiktok') return 'TikTok'
  if (p === 'linkedin') return 'LinkedIn'
  if (p === 'twitter' || p === 'x-twitter') return 'Twitter'
  if (p === 'bluesky') return 'Bluesky'
  if (p === 'mastodon') return 'Mastodon'
  if (p === 'reddit') return 'Reddit'
  if (p === 'tumblr') return 'Tumblr'
  if (p === 'pinterest') return 'Pinterest'
  if (p === 'youtube') return 'YouTube'
  if (p === 'threads') return 'Threads'
  return 'Facebook'
}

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
    errorMessage: string | null
  },
  libraryMetaById: Map<
    string,
    { title: string; type: 'image' | 'video'; caption: string; thumbnailUrl: string | null }
  >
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
    platform: normalizePlatformDisplay(post.platform),
    date,
    type: meta?.type ?? 'image',
    caption: post.captionOverride ?? meta?.caption ?? '',
    thumbnailUrl: meta?.thumbnailUrl ?? null,
    libraryItemId: post.libraryItemId,
    status: post.status,
    errorMessage: post.errorMessage,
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
  const browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  const [view, setView] = useState<'month' | 'week' | 'failed'>('month')
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date())
  const [showNewPost, setShowNewPost] = useState<boolean>(() => {
    const shouldAutoOpen = sessionStorage.getItem('planner:auto-open')
    if (shouldAutoOpen === '1') {
      sessionStorage.removeItem('planner:auto-open')
      return true
    }

    return false
  })
  const [selectedLibraryItemId, setSelectedLibraryItemId] = useState<string | null>(() => {
    const id = sessionStorage.getItem('planner:selected-library-item-id')
    if (id) {
      sessionStorage.removeItem('planner:selected-library-item-id')
      return id
    }

    return null
  })

  const queryClient = useQueryClient()
  const { auth } = useAuthStore()
  const userId = auth.user?.userId
  const plan: 'free' | 'pro' | 'enterprise' = 'free'

  const { apps: catalogApps } = useIntegrationsCatalog()
  const platformOptions = useMemo<string[]>(() => {
    const connected = catalogApps
      .filter((app) => app.connected && app.slug)
      .map((app) => {
        const s = app.slug!
        return s.charAt(0).toUpperCase() + s.slice(1)
      })
    return connected.length > 0 ? connected : ['Instagram']
  }, [catalogApps])

  const calendarQuery = useQuery({
    queryKey: [
      'content-planner',
      'calendar',
      userId,
      plan,
      currentMonth.getFullYear(),
      currentMonth.getMonth() + 1,
      browserTimeZone,
    ],
    enabled: Boolean(userId),
    queryFn: () =>
      getCalendarPosts(
        currentMonth.getFullYear(),
        currentMonth.getMonth() + 1,
        browserTimeZone
      ),
  })

  const libraryQuery = useQuery({
    queryKey: ['content-planner', 'library-meta', userId, plan],
    enabled: Boolean(userId),
    queryFn: async () => {
      const [libraries, assets] = await Promise.all([
        listLibraryItems(),
        listMediaAssets(),
      ])

      const assetsById = new Map(assets.data.map((asset) => [asset.id, asset]))
      const allMeta = libraries.data.map((item) => {
        const primaryAssetId = item.assetIds.length > 0 ? item.assetIds[0] : item.assetId
        const asset = assetsById.get(primaryAssetId)
        const mimeType = asset?.mimeType ?? 'image/jpeg'
        const title =
          item.title?.trim() ||
          (asset ? titleFromFilename(asset.filename) : `Content ${item.id.slice(0, 6)}`)
        const caption = item.caption ?? ''
        const mediaType: 'image' | 'video' = mimeType.startsWith('video/')
          ? 'video'
          : 'image'

        return {
          id: item.id,
          title,
          caption,
          type: mediaType,
          thumbnailUrl: asset?.previewUrl ?? null,
          status: item.status,
          assetIds: item.assetIds,
        }
      })

      return {
        draftItems: allMeta.filter((item) => item.status === 'DRAFT'),
        libraryMetaById: new Map(
          allMeta.map((item) => [
            item.id,
            {
              title: item.title,
              type: item.type,
              caption: item.caption,
              thumbnailUrl: item.thumbnailUrl,
              assetIds: item.assetIds,
            },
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
      platform?: string
      captionOverride?: string
    }) => {
      const scheduledAt = combineDateAndTime(payload.date, payload.timeLabel)
      const normalizedPlatform = payload.platform?.toLowerCase() ?? 'instagram'

      if (!userId) {
        throw new Error('User session required')
      }

      return schedulePlannerPost({
        libraryItemId: payload.libraryItemId,
        platform: normalizedPlatform,
        scheduledAt: scheduledAt.toISOString(),
        captionOverride: payload.captionOverride?.trim() || undefined,
        timeZone: browserTimeZone,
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
    mutationFn: (postId: string) => {
      if (!userId) {
        throw new Error('User session required')
      }

      return cancelPlannerPost(postId)
    },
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
  const failedPosts = posts.filter((post) => post.status === 'FAILED')

  const schedulePost = async (payload: {
    libraryItemId: string
    date: Date
    timeLabel: string
    platform?: string
    captionOverride?: string
  }) => {
    await scheduleMutation.mutateAsync(payload)
    setShowNewPost(false)
    setSelectedLibraryItemId(null)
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
    selectedLibraryItemId,
    setSelectedLibraryItemId,
    posts,
    failedPosts,
    draftItems: libraryQuery.data?.draftItems ?? [],
    platformOptions,
    isLoading: calendarQuery.isLoading,
    isScheduling: scheduleMutation.isPending,
    isCancelling: cancelMutation.isPending,
    browserTimeZone,
    schedulePost,
    cancelPost,
  }
}
