import { apiClient } from '@/lib/api-client'
import type {
  GenerateParams,
  GeneratedImage,
  UsageStats,
  RecentPrompt,
  CreditsBalance,
} from '../types'

export interface PaginatedImages {
  items: GeneratedImage[]
  total: number
  page: number
  limit: number
}

export const imageGeneratorApi = {
  async generate(params: GenerateParams): Promise<GeneratedImage[]> {
    const { data } = await apiClient.post('/v1/image-generator/generate', params)
    // API returns completed images — add status field for frontend type compatibility
    return (data.data as Omit<GeneratedImage, 'status'>[]).map((img) => ({
      ...img,
      status: 'completed' as const,
    }))
  },

  async listImages(
    page = 1,
    limit = 20,
    filter: 'all' | 'favorites' = 'all'
  ): Promise<PaginatedImages> {
    const { data } = await apiClient.get('/v1/image-generator/images', {
      params: { page, limit, filter },
    })
    const raw = data.data as { items: Omit<GeneratedImage, 'status'>[]; total: number; page: number; limit: number }
    return {
      ...raw,
      items: raw.items.map((img) => ({ ...img, status: 'completed' as const })),
    }
  },

  async deleteImage(id: string): Promise<void> {
    await apiClient.delete(`/v1/image-generator/images/${id}`)
  },

  async toggleFavorite(id: string): Promise<{ isFavorited: boolean }> {
    const { data } = await apiClient.patch(`/v1/image-generator/images/${id}/favorite`)
    return data.data
  },

  async getStats(): Promise<UsageStats> {
    const { data } = await apiClient.get('/v1/image-generator/stats')
    return data.data
  },

  async getRecentPrompts(limit = 10): Promise<RecentPrompt[]> {
    const { data } = await apiClient.get('/v1/image-generator/recent-prompts', {
      params: { limit },
    })
    return data.data
  },

  async getCreditsBalance(): Promise<CreditsBalance> {
    const { data } = await apiClient.get('/v1/credits/balance')
    return data.data
  },

  async addToLibrary(
    imageId: string,
    params: { caption?: string; hashtags?: string[]; platforms: string[] }
  ): Promise<{ libraryItemId: string }> {
    const { data } = await apiClient.post(`/v1/image-generator/images/${imageId}/add-to-library`, params)
    return data.data
  },

  async getModels(): Promise<{
    providers: {
      huggingface: { textToImage: string[]; imageToImage: string[] }
    }
  }> {
    const { data } = await apiClient.get('/v1/image-generator/models')
    return data.data
  },
}
