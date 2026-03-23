import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { getIntegrationsCatalog } from '@/features/settings/integrations/api/get-integrations-catalog'
import {
  deleteMediaAsset,
  deleteLibraryItem,
  listLibraryItems,
  listMediaAssets,
} from '../api/content-library.api'
import {
  type ContentItem,
  type PlatformName,
  type StatusFilter,
  type PlatformFilter,
  type ViewMode,
} from '../types'
import { platformFromSlug, toContentItem } from './content-library.helpers'
import { useContentLibraryUploadWorkflow } from './use-content-library-upload-workflow'

export function useContentLibrary() {
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [filterStatus, setFilterStatus] = useState<StatusFilter>('All')
  const [filterPlatform, setFilterPlatform] = useState<PlatformFilter>('All')
  const [selected, setSelected] = useState<string[]>([])

  const queryClient = useQueryClient()
  const { auth } = useAuthStore()
  const userId = auth.user?.userId
  const plan: 'free' | 'pro' | 'enterprise' = 'free'

  const uploadWorkflow = useContentLibraryUploadWorkflow({
    userId: userId ?? '',
    plan,
    queryClient,
  })

  const mediaQuery = useQuery({
    queryKey: ['content-library', 'media', userId, plan],
    enabled: Boolean(userId),
    queryFn: () => listMediaAssets(),
  })

  const libraryQuery = useQuery({
    queryKey: ['content-library', 'items', userId, plan],
    enabled: Boolean(userId),
    queryFn: () => listLibraryItems(),
  })

  const integrationsQuery = useQuery({
    queryKey: ['integrations', 'catalog', userId],
    enabled: Boolean(userId),
    queryFn: () => getIntegrationsCatalog(userId!),
  })

  const deleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      if (!userId) {
        throw new Error('User session required')
      }

      const byId = new Map(contentItems.map((item) => [item.id, item]))

      for (const id of ids) {
        const item = byId.get(id)
        await deleteLibraryItem(id)

        const assetIds = item?.assetIds ?? []
        for (const assetId of assetIds) {
          await deleteMediaAsset(assetId)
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
  const contentItems = libraries.map((item) => {
    const primaryAssetId = item.assetIds.length > 0 ? item.assetIds[0] : item.assetId
    return toContentItem(item, assetsById.get(primaryAssetId))
  })

  const filtered = contentItems.filter((item) => {
    const statusOk = filterStatus === 'All' || item.status === filterStatus
    const platformOk =
      filterPlatform === 'All' ||
      item.platforms.includes(
        filterPlatform as ContentItem['platforms'][number]
      )

    return statusOk && platformOk
  })

  const seenAssetIds = new Set<string>()
  const storageUsedBytes = libraries.reduce((sum, item) => {
    const assetIds = item.assetIds.length > 0 ? item.assetIds : [item.assetId]

    return sum + assetIds.reduce((assetSum, assetId) => {
      if (seenAssetIds.has(assetId)) {
        return assetSum
      }

      const asset = assetsById.get(assetId)
      if (!asset) return assetSum

      seenAssetIds.add(assetId)
      return assetSum + asset.size
    }, 0)
  }, 0)

  const connectedPlatformOptions =
    integrationsQuery.data?.data
      .filter((item) => item.connected)
      .map((item) => platformFromSlug(item.slug))
      .filter((item): item is PlatformName => Boolean(item)) ?? []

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
    pendingFiles: uploadWorkflow.pendingFiles,
    isUploadDialogOpen: uploadWorkflow.isUploadDialogOpen,
    handleUploadDialogOpenChange: uploadWorkflow.handleUploadDialogOpenChange,
    prepareUpload: uploadWorkflow.prepareUpload,
    submitUploadWithMetadata: uploadWorkflow.submitUploadWithMetadata,
    generateCaptionForPendingFile: uploadWorkflow.generateCaptionForPendingFile,
    deleteSelected,
    isUploading: uploadWorkflow.isUploading,
    isGeneratingCaption: uploadWorkflow.isGeneratingCaption,
    isDeleting: deleteMutation.isPending,
    isLoading: mediaQuery.isLoading || libraryQuery.isLoading,
    filtered,
    storageUsedBytes,
    connectedPlatformOptions,
  }
}
