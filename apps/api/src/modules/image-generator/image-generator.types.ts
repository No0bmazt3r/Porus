export type Provider = 'huggingface'
export type Quality = 'standard' | 'high' | 'ultra'
export type AspectRatio = '1:1' | '4:5' | '16:9' | '9:16' | '3:2' | '2:3'

export interface GenerateTextToImageDto {
  prompt: string
  provider: Provider
  model: string
  style?: string
  ratio: AspectRatio
  quality: Quality
  count: 1 | 2 | 4
}

export interface GenerationResult {
  id: string
  storageKey: string
  storageUrl: string
  prompt: string
  provider: Provider
  model: string
  style?: string
  ratio: AspectRatio
  quality: Quality
  width: number
  height: number
  creditsUsed: number
  isFavorited: boolean
  createdAt: string
}

export interface PaginatedImages {
  items: GenerationResult[]
  total: number
  page: number
  limit: number
}

export interface UsageStats {
  totalGenerated: number
  thisMonth: number
  creditsBalance: number
  totalSpent: number
}

export interface RecentPrompt {
  id: string
  prompt: string
  model: string
  status: string
  createdAt: string
}

export const CREDIT_COST: Record<Quality, number> = {
  standard: 1,
  high: 2,
  ultra: 4,
}

export const RATIO_DIMENSIONS: Record<AspectRatio, { width: number; height: number }> = {
  '1:1':  { width: 1024, height: 1024 },
  '4:5':  { width: 896,  height: 1120 },
  '16:9': { width: 1280, height: 720  },
  '9:16': { width: 720,  height: 1280 },
  '3:2':  { width: 1152, height: 768  },
  '2:3':  { width: 768,  height: 1152 },
}
