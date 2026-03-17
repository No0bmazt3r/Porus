import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { getIntegrationsCatalog } from '@/features/settings/integrations/api/get-integrations-catalog'
import {
  confirmMediaUpload,
  createLibraryItem,
  deleteMediaAsset,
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

function slugifyTitle(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function toApiPlatform(platform: PlatformName): string {
  if (platform === 'Instagram') return 'instagram'
  if (platform === 'TikTok') return 'tiktok'
  if (platform === 'LinkedIn') return 'linkedin'
  if (platform === 'Twitter') return 'twitter'
  return 'facebook'
}

function platformFromSlug(slug: string): PlatformName | null {
  if (slug === 'instagram') return 'Instagram'
  if (slug === 'tiktok') return 'TikTok'
  if (slug === 'linkedin') return 'LinkedIn'
  if (slug === 'twitter') return 'Twitter'
  if (slug === 'facebook') return 'Facebook'
  return null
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
    thumbnailUrl: asset?.previewUrl ?? null,
  }
}

export function useContentLibrary() {
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [filterStatus, setFilterStatus] = useState<StatusFilter>('All')
  const [filterPlatform, setFilterPlatform] = useState<PlatformFilter>('All')
  const [selected, setSelected] = useState<string[]>([])
  const [pendingFiles, setPendingFiles] = useState<File[]>([])
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)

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

  const integrationsQuery = useQuery({
    queryKey: ['integrations', 'catalog', userId],
    queryFn: () => getIntegrationsCatalog(userId),
  })

  const uploadMutation = useMutation({
    mutationFn: async (payload: {
      files: File[]
      title: string
      caption: string
      platforms: PlatformName[]
    }) => {
      for (const [index, file] of payload.files.entries()) {
        const ext = file.name.split('.').pop() ?? 'bin'
        const titleSlug = slugifyTitle(payload.title) || `upload-${Date.now()}`
        const indexedFilename =
          payload.files.length > 1 ? `${titleSlug}-${index + 1}.${ext}` : `${titleSlug}.${ext}`

        const presign = await requestMediaPresign(userId, plan, {
          filename: indexedFilename,
          mimeType: file.type,
          size: file.size,
        })

        await uploadFileToPresignedUrl(presign.presignedUrl, file, file.type)
        await confirmMediaUpload(userId, plan, presign.assetId)

        await createLibraryItem(userId, plan, {
          assetId: presign.assetId,
          caption: payload.caption,
          hashtags: [],
          platforms: payload.platforms.map(toApiPlatform),
        })
      }
    },
    onSuccess: async () => {
      setPendingFiles([])
      setIsUploadDialogOpen(false)
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['content-library', 'media', userId, plan],
        }),
        queryClient.invalidateQueries({
          queryKey: ['content-library', 'items', userId, plan],
        }),
      ])
      await Promise.all([
        queryClient.refetchQueries({
          queryKey: ['content-library', 'media', userId, plan],
          exact: true,
        }),
        queryClient.refetchQueries({
          queryKey: ['content-library', 'items', userId, plan],
          exact: true,
        }),
      ])

      toast.success('Upload completed and library updated.')
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Upload failed')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const byId = new Map(contentItems.map((item) => [item.id, item]))

      for (const id of ids) {
        const item = byId.get(id)
        await deleteLibraryItem(userId, plan, id)
        if (item?.assetId) {
          await deleteMediaAsset(userId, plan, item.assetId)
        }
      }
    },
    onSuccess: async () => {
      setSelected([])
      await queryClient.invalidateQueries({
        queryKey: ['content-library', 'items', userId, plan],
      })
      await queryClient.invalidateQueries({
        queryKey: ['content-library', 'media', userId, plan],
      })
      await Promise.all([
        queryClient.refetchQueries({
          queryKey: ['content-library', 'items', userId, plan],
          exact: true,
        }),
        queryClient.refetchQueries({
          queryKey: ['content-library', 'media', userId, plan],
          exact: true,
        }),
      ])

      toast.success('Selected content deleted from library and storage.')
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Delete failed')
    },
  })

  const toggleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const assets = mediaQuery.data?.data ?? []
  const libraries = libraryQuery.data?.data ?? []
  const assetsById = new Map(assets.map((asset) => [asset.id, asset]))
  const contentItems = libraries.map((item) => toContentItem(item, assetsById.get(item.assetId)))

  const filtered = contentItems.filter((item) => {
    const statusOk = filterStatus === 'All' || item.status === filterStatus
    const platformOk =
      filterPlatform === 'All' ||
      item.platforms.includes(
        filterPlatform as ContentItem['platforms'][number]
      )

    return statusOk && platformOk
  })

  const storageUsedBytes = assets.reduce((sum, asset) => sum + asset.size, 0)

  const connectedPlatformOptions =
    integrationsQuery.data?.data
      .filter((item) => item.connected)
      .map((item) => platformFromSlug(item.slug))
      .filter((item): item is PlatformName => Boolean(item)) ?? []

  const prepareUpload = (files: File[]) => {
    if (files.length === 0) return
    setPendingFiles(files)
    setIsUploadDialogOpen(true)
  }

  const submitUploadWithMetadata = async (payload: {
    title: string
    caption: string
    platforms: PlatformName[]
  }) => {
    await uploadMutation.mutateAsync({
      files: pendingFiles,
      title: payload.title,
      caption: payload.caption,
      platforms: payload.platforms,
    })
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
    pendingFiles,
    isUploadDialogOpen,
    setIsUploadDialogOpen,
    prepareUpload,
    submitUploadWithMetadata,
    deleteSelected,
    isUploading: uploadMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isLoading: mediaQuery.isLoading || libraryQuery.isLoading,
    filtered,
    storageUsedBytes,
    connectedPlatformOptions,
  }
}
