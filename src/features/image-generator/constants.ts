import { Grid3x3, Zap, Star } from 'lucide-react'
import { type RecentPrompt, type Stat } from './types'

export const RECENT_PROMPTS: RecentPrompt[] = [
  {
    id: 1,
    text: 'Minimal product promo for skincare brand',
    time: '2 hours ago',
  },
  {
    id: 2,
    text: 'Abstract gradient background for tech startup',
    time: '3 hours ago',
  },
  {
    id: 3,
    text: 'Cozy coffee shop aesthetic for Instagram',
    time: '5 hours ago',
  },
  { id: 4, text: 'Modern fitness motivation post', time: 'Yesterday' },
]

export const STATS: Stat[] = [
  { label: 'Images Generated', value: '156', icon: Grid3x3 },
  { label: 'Credits Used', value: '312', icon: Zap },
  { label: 'Favorites', value: '24', icon: Star },
]

export const GRADIENTS = [
  'from-rose-200 via-pink-200 to-purple-200',
  'from-blue-300 via-cyan-200 to-teal-200',
  'from-amber-200 via-orange-200 to-yellow-200',
  'from-emerald-200 via-green-200 to-lime-200',
  'from-slate-200 via-gray-200 to-zinc-300',
  'from-violet-200 via-purple-200 to-fuchsia-200',
  'from-indigo-200 via-blue-200 to-sky-200',
]
