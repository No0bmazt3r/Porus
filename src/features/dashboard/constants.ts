import {
  Calendar,
  Heart,
  Instagram,
  Linkedin,
  TrendingUp,
  Users,
} from 'lucide-react'
import {
  IconFacebook,
  IconTelegram,
  IconSlack,
  IconDiscord,
  IconGithub,
} from '@/assets/brand-icons'

export const STATS = [
  {
    title: 'Total Likes',
    value: '12,458',
    description: 'Last 7 days',
    icon: Heart,
  },
  {
    title: 'Engagement Rate',
    value: '7.4%',
    description: 'Last 7 days',
    icon: TrendingUp,
    trend: '7%',
  },
  {
    title: 'Followers Growth',
    value: '+2,350',
    description: 'Last 7 days',
    icon: Users,
  },
  {
    title: 'Scheduled Posts',
    value: '24',
    description: 'Next 7 days',
    icon: Calendar,
  },
]

export const PLATFORMS = [
  {
    name: 'Instagram',
    connected: true,
    status: 'Connected',
    icon: Instagram,
    color: 'text-pink-500',
  },
  {
    name: 'TikTok',
    connected: true,
    status: 'Connected',
    icon: IconTelegram,
    color: 'text-black',
  },
  {
    name: 'Twitter',
    connected: false,
    status: 'Reconnect',
    icon: IconFacebook,
    color: 'text-blue-400',
    error: true,
  },
  {
    name: 'LinkedIn',
    connected: true,
    status: 'Connected',
    icon: Linkedin,
    color: 'text-blue-700',
  },
  {
    name: 'Slack',
    connected: false,
    status: 'Connect',
    icon: IconSlack,
    color: 'text-purple-600',
  },
  {
    name: 'Discord',
    connected: true,
    status: 'Connected',
    icon: IconDiscord,
    color: 'text-indigo-500',
  },
  {
    name: 'GitHub',
    connected: false,
    status: 'Connect',
    icon: IconGithub,
    color: 'text-gray-900',
  },
]

export const UPCOMING_POSTS = [
  {
    title: 'Product Promo',
    date: 'Feb 20, 2026',
    platform: 'Instagram',
    color: 'bg-blue-500',
  },
  {
    title: 'Quote Post',
    date: 'Feb 22, 2026',
    platform: 'TikTok',
    color: 'bg-purple-500',
  },
  {
    title: 'Tutorial Video',
    date: 'Feb 24, 2026',
    platform: 'LinkedIn',
    color: 'bg-green-500',
  },
]
