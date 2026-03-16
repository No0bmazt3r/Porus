import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth-store'
import {
  confirmMediaUpload,
  createLibraryItem,
  deleteLibraryItem,
  listLibraryItems,
  listMediaAssets,
  requestMediaPresign,
  uploadFileToPresignedUrl,
  type LibraryItem,
  type MediaAsset,
} from '../api/content-library.api'
import {
  type ContentItem,
  type LibraryItemStatus,
  type PlatformName,
  type StatusFilter,
  type PlatformFilter,
  type ViewMode,
} from '../types'

const gradientClasses = [
  'from-amber-200 to-orange-300',
  'from-purple-200 to-pink-300',
  'from-blue-200 to-indigo-300',
  'from-emerald-200 to-teal-300',
  'from-rose-200 to-red-300',
  'from-cyan-200 to-sky-300',
]

function normalizePlatform(platform: string): PlatformName {
  const normalized = platform.trim().toLowerCase()

  if (normalized === 'instagram') return 'Instagram'
  if (normalized === 'tiktok') return 'TikTok'
  if (normalized === 'linkedin') return 'LinkedIn'
  if (normalized === 'twitter') return 'Twitter'
  return 'Facebook'
}

function normalizeStatus(status: LibraryItem['status']): LibraryItemStatus {
  if (status === 'DRAFT') return 'Draft'
  if (status === 'SCHEDULED') return 'Scheduled'
  if (status === 'POSTED') return 'Posted'
  return 'Failed'
}

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function titleFromFilename(filename: string): string {
  const withoutExt = filename.replace(/\.[^/.]+$/, '')
  return withoutExt
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function toContentItem(item: LibraryItem, asset: MediaAsset | undefined): ContentItem {
  const mimeType = asset?.mimeType ?? 'image/jpeg'
  const fileType = mimeType.startsWith('video/') ? 'video' : 'image'
  const safePlatforms = item.platforms.length > 0 ? item.platforms : ['instagram']
  const seed = item.id.charCodeAt(item.id.length - 1) ?? 0

  return {
    id: item.id,
    assetId: item.assetId,
    title: asset ? titleFromFilename(asset.filename) : `Content ${item.id.slice(0, 6)}`,
    caption: item.caption ?? '',
    platforms: safePlatforms.map(normalizePlatform),
    status: normalizeStatus(item.status),
    type: fileType,
    gradient: gradientClasses[seed % gradientClasses.length],
    size: asset ? formatSize(asset.size) : '0 KB',
  }
}

export function useContentLibrary() {
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [filterStatus, setFilterStatus] = useState<StatusFilter>('All')
  const [filterPlatform, setFilterPlatform] = useState<PlatformFilter>('All')
  const [selected, setSelected] = useState<string[]>([])

  const queryClient = useQueryClient()
  const { auth } = useAuthStore()
  const userId = auth.user?.accountNo ?? 'ACC001'
  const plan: 'free' | 'pro' | 'enterprise' = 'free'

  const mediaQuery = useQuery({
    queryKey: ['content-library', 'media', userId, plan],
    queryFn: () => listMediaAssets(userId, plan),
  })

  const libraryQuery = useQuery({
    queryKey: ['content-library', 'items', userId, plan],
    queryFn: () => listLibraryItems(userId, plan),
  })

  const uploadMutation = useMutation({
    mutationFn: async (files: File[]) => {
      for (const file of files) {
        const presign = await requestMediaPresign(userId, plan, {
          filename: file.name,
          mimeType: file.type,
          size: file.size,
        })

        await uploadFileToPresignedUrl(presign.presignedUrl, file, file.type)
        await confirmMediaUpload(userId, plan, presign.assetId)

        await createLibraryItem(userId, plan, {
          assetId: presign.assetId,
          caption: titleFromFilename(file.name),
          hashtags: [],
          platforms: ['instagram'],
        })
      }
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['content-library', 'media', userId],
        }),
        queryClient.invalidateQueries({
          queryKey: ['content-library', 'items', userId],
        }),
      ])
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      for (const id of ids) {
        await deleteLibraryItem(userId, plan, id)
      }
    },
    onSuccess: async () => {
      setSelected([])
      await queryClient.invalidateQueries({
        queryKey: ['content-library', 'items', userId],
      })
    },
  })

  const toggleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const contentItems = useMemo(() => {
    const assets = mediaQuery.data?.data ?? []
    const libraries = libraryQuery.data?.data ?? []
    const assetsById = new Map(assets.map((asset) => [asset.id, asset]))

    return libraries.map((item) => toContentItem(item, assetsById.get(item.assetId)))
  }, [libraryQuery.data?.data, mediaQuery.data?.data])

  const filtered = useMemo(
    () =>
      contentItems.filter((item) => {
        const statusOk = filterStatus === 'All' || item.status === filterStatus
        const platformOk =
          filterPlatform === 'All' ||
          item.platforms.includes(
            filterPlatform as ContentItem['platforms'][number]
          )

        return statusOk && platformOk
      }),
    [contentItems, filterStatus, filterPlatform]
  )

  const storageUsedBytes = useMemo(
    () => (mediaQuery.data?.data ?? []).reduce((sum, asset) => sum + asset.size, 0),
    [mediaQuery.data?.data]
  )

  const uploadFiles = async (files: File[]) => {
    await uploadMutation.mutateAsync(files)
  }

  const deleteSelected = async () => {
    if (selected.length === 0) return
    await deleteMutation.mutateAsync(selected)
  }

  return {
    viewMode,
    setViewMode,
    filterStatus,
    setFilterStatus,
    filterPlatform,
    setFilterPlatform,
    selected,
    setSelected,
    toggleSelect,
    uploadFiles,
    deleteSelected,
    isUploading: uploadMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isLoading: mediaQuery.isLoading || libraryQuery.isLoading,
    filtered,
    storageUsedBytes,
  }
}
