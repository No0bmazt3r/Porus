import { type LucideIcon } from 'lucide-react'

export type Provider = 'huggingface'
export type Quality = 'standard' | 'high' | 'ultra'
export type AspectRatio = '1:1' | '4:5' | '16:9' | '9:16' | '3:2' | '2:3'

export interface GenerateParams {
  prompt: string
  provider: Provider
  model: string
  style: string
  ratio: AspectRatio
  quality: Quality
  count: 1 | 2 | 4
}

export interface GeneratedImage {
  id: string
  storageKey: string
  prompt: string
  provider: Provider
  model: string
  style?: string
  ratio: AspectRatio
  quality: Quality
  width: number
  height: number
  storageUrl: string
  creditsUsed: number
  isFavorited: boolean
  // 'generating' is a frontend-only optimistic state, never returned by API
  status: 'generating' | 'completed' | 'failed'
  createdAt: string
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

export interface CreditsBalance {
  balance: number
  totalEarned: number
  totalSpent: number
  lastResetAt: string
  nextResetAt: string
}

export type ViewMode = 'grid' | 'large' | 'list' | 'table'
export type Filter = 'all' | 'favorites' | 'recent'

export type PromptSuggestion = {
  id: number
  text: string
  category: string
}

export type Stat = {
  label: string
  value: string
  icon: LucideIcon
}

export const CREDIT_COST: Record<Quality, number> = {
  standard: 1,
  high: 2,
  ultra: 4,
}
