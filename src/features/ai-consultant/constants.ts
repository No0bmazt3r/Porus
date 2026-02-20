import { AIModel, ChatMode, Message, RecentChat } from './types'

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

export const INITIAL_MESSAGES: Message[] = []

export const RECENT_CHATS: RecentChat[] = [
  {
    id: 1,
    title: 'Brand Strategy Audit',
    date: '05/05/24',
    lastMessage: 'The core value proposition needs to be more distinct...',
  },
  {
    id: 2,
    title: 'Content Pillar Roadmap',
    date: '05/05/24',
    lastMessage: 'We should focus on these three primary pillars...',
  },
  {
    id: 3,
    title: 'Market Entry Analysis',
    date: '05/06/24',
    lastMessage: 'Competitor pricing suggests a gap in the mid-tier...',
  },
  {
    id: 4,
    title: 'Customer Persona Profile',
    date: '05/06/24',
    lastMessage: 'Targeting Gen Z requires a more authentic voice...',
  },
  {
    id: 5,
    title: 'Pricing Strategy Review',
    date: '05/07/24',
    lastMessage: 'Consider a freemium model to increase user acquisition...',
  },
  {
    id: 6,
    title: 'Growth Growth Tactics',
    date: '05/07/24',
    lastMessage: 'Referral loops will be key to organic expansion...',
  },
]
