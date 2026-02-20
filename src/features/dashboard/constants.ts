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

export const STATS = {
  '7days': [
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
  ],
  monthly: [
    {
      title: 'Total Likes',
      value: '52,140',
      description: 'Last 30 days',
      icon: Heart,
    },
    {
      title: 'Engagement Rate',
      value: '8.2%',
      description: 'Last 30 days',
      icon: TrendingUp,
      trend: '12%',
    },
    {
      title: 'Followers Growth',
      value: '+9,820',
      description: 'Last 30 days',
      icon: Users,
    },
    {
      title: 'Scheduled Posts',
      value: '96',
      description: 'Next 30 days',
      icon: Calendar,
    },
  ],
}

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
  {
    title: 'New Feature Announcement',
    date: 'Feb 26, 2026',
    platform: 'Twitter',
    color: 'bg-sky-500',
  },
  {
    title: 'Behind the Scenes',
    date: 'Feb 28, 2026',
    platform: 'Instagram',
    color: 'bg-pink-500',
  },
  {
    title: 'Weekly Roundup',
    date: 'Mar 02, 2026',
    platform: 'LinkedIn',
    color: 'bg-indigo-500',
  },
]

export const TOP_POSTS = [
  {
    title: 'Product Launch Video',
    platform: 'Instagram',
    likes: '1,245',
    color: 'from-purple-500 to-pink-500',
    icon: Instagram,
  },
  {
    title: 'Behind the Scenes',
    platform: 'TikTok',
    likes: '980',
    color: 'from-blue-400 to-blue-600',
    icon: IconTelegram, // Using Telegram icon as placeholder for TikTok if not available, wait, I see TikTok in platforms had IconTelegram.
  },
  {
    title: 'Customer Testimonial',
    platform: 'Instagram',
    likes: '856',
    color: 'from-orange-400 to-red-500',
    icon: Instagram,
  },
  {
    title: 'Tutorial Series Ep.3',
    platform: 'LinkedIn',
    likes: '742',
    color: 'from-green-400 to-emerald-600',
    icon: Linkedin,
  },
]
