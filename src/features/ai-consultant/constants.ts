import { AIModel, ChatMode, Message } from './types'

export const AI_MODELS: AIModel[] = [
  { id: 'gpt-4o', name: 'GPT-4o', badge: 'Recommended' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini' },
  { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet' },
  { id: 'gemini-pro', name: 'Gemini Pro' },
]

export const CHAT_MODES: ChatMode[] = [
  {
    id: 'consultant',
    label: 'Consultant',
    description: 'Brand strategy assistant',
  },
  {
    id: 'copywriter',
    label: 'Copywriter',
    description: 'Writes engaging copy',
  },
  { id: 'analyst', label: 'Analyst', description: 'Breaks down analytics' },
  { id: 'coach', label: 'Coach', description: 'Motivational, supportive' },
]

export const USER = {
  name: 'Sharvin Kanesan',
  email: 'sharvinkanesan6@gmail.com',
  avatar: '/avatars/shadcn.jpg',
  initials: 'SK',
}

export const INITIAL_MESSAGES: Message[] = [
  {
    id: 1,
    role: 'assistant',
    content:
      "Hello! I'm your AI consultant. How can I help you with your brand strategy today?",
  },
]
