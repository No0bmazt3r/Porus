import { type LucideIcon } from 'lucide-react'

export type GeneratedImage = {
  id: number
  prompt: string
  imageUrl: string
  gradient: string
  createdAt: Date
  status: 'generating' | 'completed' | 'failed'
}

export type PromptSuggestion = {
  id: number
  text: string
  category: string
}

export type ViewMode = 'grid' | 'large' | 'list' | 'table'
export type Filter = 'all' | 'favorites' | 'recent'

export type RecentPrompt = {
  id: number
  text: string
  time: string
}

export type Stat = {
  label: string
  value: string
  icon: LucideIcon
}
