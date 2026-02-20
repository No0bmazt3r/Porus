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

export const INITIAL_MESSAGES: Message[] = [
  {
    id: 1,
    role: 'assistant',
    content:
      "Hello! I'm your AI consultant. How can I help you with your brand strategy today?",
  },
]

export const RECENT_CHATS: RecentChat[] = [
  {
    id: 1,
    title: 'Brand Strategy Q&A',
    date: '05/05/24',
    lastMessage: "Hello! I'm your AI consultant. Brand strategy Q&A. Won't know about...",
  },
  {
    id: 2,
    title: 'Content Ideas 05/24',
    date: '05/05/24',
    lastMessage: 'How can your brand leverage content ideas 05/24. Content Ideas...',
  },
  {
    id: 3,
    title: 'Market Entry Strategy',
    date: '05/06/24',
    lastMessage: 'Let’s analyze the competitive landscape for your new product...',
  },
  {
    id: 4,
    title: 'Customer Persona Audit',
    date: '05/06/24',
    lastMessage: 'Based on your data, your primary audience segment is...',
  },
  {
    id: 5,
    title: 'Pricing Optimization',
    date: '05/07/24',
    lastMessage: 'I suggest a tiered subscription model to maximize LTV...',
  },
  {
    id: 6,
    title: 'SEO & Growth Roadmap',
    date: '05/07/24',
    lastMessage: 'We should focus on long-tail keywords related to...',
  },
]
