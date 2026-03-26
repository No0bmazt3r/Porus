/**
 * useImageQueries
 * Single responsibility: owns all React Query declarations for the
 * image-generator feature. No UI state, no event handlers.
 */
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { imageGeneratorApi } from '../api/image-generator.api'

export const IMAGE_QUERY_KEYS = {
  images: (filter: string) => ['generated-images', filter] as const,
  stats: () => ['image-generator-stats'] as const,
  recentPrompts: () => ['recent-prompts'] as const,
  credits: () => ['credits-balance'] as const,
  models: () => ['image-generator-models'] as const,
}

export function useImageQueries(filter: 'all' | 'favorites') {
  const imagesQuery = useQuery({
    queryKey: IMAGE_QUERY_KEYS.images(filter),
    queryFn: () => imageGeneratorApi.listImages(1, 40, filter),
  })

  const statsQuery = useQuery({
    queryKey: IMAGE_QUERY_KEYS.stats(),
    queryFn: imageGeneratorApi.getStats,
    staleTime: 60_000,
  })

  const recentPromptsQuery = useQuery({
    queryKey: IMAGE_QUERY_KEYS.recentPrompts(),
    queryFn: () => imageGeneratorApi.getRecentPrompts(10),
  })

  const creditsQuery = useQuery({
    queryKey: IMAGE_QUERY_KEYS.credits(),
    queryFn: imageGeneratorApi.getCreditsBalance,
    staleTime: 30_000,
  })

  const modelsQuery = useQuery({
    queryKey: IMAGE_QUERY_KEYS.models(),
    queryFn: imageGeneratorApi.getModels,
    staleTime: 5 * 60_000,
  })

  return {
    imagesQuery,
    statsQuery,
    recentPromptsQuery,
    creditsQuery,
    modelsQuery,
  }
}

/** Returns a stable function that invalidates all image-generator queries. */
export function useInvalidateImageQueries() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ['generated-images'] })
    queryClient.invalidateQueries({ queryKey: IMAGE_QUERY_KEYS.stats() })
    queryClient.invalidateQueries({ queryKey: IMAGE_QUERY_KEYS.recentPrompts() })
    queryClient.invalidateQueries({ queryKey: IMAGE_QUERY_KEYS.credits() })
  }
}
