export type Message = {
  id: number
  role: 'user' | 'assistant'
  content: string
}

export type UploadedFile = {
  id: number
  name: string
  size: string
}

export type AIModel = {
  id: string
  name: string
  badge?: string
}

export type ChatMode = {
  id: string
  label: string
  description: string
}

export type RecentChat = {
  id: number
  title: string
  date: string
  lastMessage: string
}
