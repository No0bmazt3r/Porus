import {
  Heart,
  TrendingUp,
  Users,
  Calendar,
} from 'lucide-react'
import { Instagram, Linkedin } from 'lucide-react'
import { IconTelegram } from '@/assets/brand-icons'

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
    icon: IconTelegram,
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
