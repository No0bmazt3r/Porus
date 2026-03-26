/**
 * useImageGenerator
 * Composes useImageQueries + useImageGeneration + local UI state (view, filter,
 * selection). This is the single hook the page component imports.
 */
import { useState, useCallback } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { imageGeneratorApi } from '../api/image-generator.api'
import { useImageQueries, useInvalidateImageQueries, IMAGE_QUERY_KEYS } from './use-image-queries'
import { useImageGeneration } from './use-image-generation'
import type { GeneratedImage, ViewMode, Filter } from '../types'

export function useImageGenerator() {
  const queryClient = useQueryClient()
  const invalidateAll = useInvalidateImageQueries()

  const [view, setView] = useState<ViewMode>('grid')
  const [filter, setFilter] = useState<Filter>('all')
  const [selected, setSelected] = useState<string[]>([])
  const [activePrompt, setActivePrompt] = useState('')

  const apiFilter = filter === 'favorites' ? 'favorites' : 'all'
  const queries = useImageQueries(apiFilter)

  const generation = useImageGeneration({ onSuccess: invalidateAll })

  // ─── Delete mutation ──────────────────────────────────────────────────────────

  const deleteMutation = useMutation({
    mutationFn: (id: string) => imageGeneratorApi.deleteImage(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['generated-images'] })
      queryClient.invalidateQueries({ queryKey: IMAGE_QUERY_KEYS.stats() })
      setSelected([])
    },
    onError: () => toast.error('Failed to delete image'),
  })

  // ─── Favorite mutation ────────────────────────────────────────────────────────

  const favoriteMutation = useMutation({
    mutationFn: (id: string) => imageGeneratorApi.toggleFavorite(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['generated-images'] })
    },
  })

  // ─── Selection handlers ───────────────────────────────────────────────────────

  const toggleSelect = useCallback((id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }, [])

  const handleDeleteSelected = useCallback(() => {
    selected.forEach((id) => deleteMutation.mutate(id))
  }, [selected, deleteMutation])

  const handleDeleteImage = useCallback(
    (id: string) => deleteMutation.mutate(id),
    [deleteMutation]
  )

  const handleToggleFavorite = useCallback(
    (id: string) => favoriteMutation.mutate(id),
    [favoriteMutation]
  )

  const handlePromptClick = useCallback((text: string) => {
    setActivePrompt(text)
  }, [])

  // ─── Compose image list (optimistic pending + server) ─────────────────────────

  const serverImages = queries.imagesQuery.data?.items ?? []
  const filteredServer =
    filter === 'recent'
      ? serverImages.filter(
          (img) =>
            Date.now() - new Date(img.createdAt).getTime() < 24 * 60 * 60 * 1000
        )
      : serverImages

  const images: GeneratedImage[] = [...generation.pendingImages, ...filteredServer]

  return {
    // Image list
    images,
    isLoadingImages: queries.imagesQuery.isLoading,
    imageCount: queries.imagesQuery.data?.total ?? 0,

    // Generation
    isGenerating: generation.isGenerating,
    genState: generation.genState,
    handleGenerate: generation.handleGenerate,

    // View / filter / selection
    view,
    setView,
    filter,
    setFilter,
    selected,
    toggleSelect,
    handleDeleteSelected,
    handleDeleteImage,
    handleToggleFavorite,
    handlePromptClick,
    activePrompt,

    // Sidebar data
    stats: queries.statsQuery.data,
    recentPrompts: queries.recentPromptsQuery.data ?? [],
    credits: queries.creditsQuery.data,
    models: queries.modelsQuery.data,
  }
}
