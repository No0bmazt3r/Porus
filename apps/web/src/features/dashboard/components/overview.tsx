import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { analyticsDataMode } from '@/config/analytics-data-mode'
import { Heart, TrendingUp, Users, Calendar } from 'lucide-react'
import { resolveUserPlan } from '@/lib/user-plan'
import { useAuthStore } from '@/stores/auth-store'
import { getOverviewStats, type OverviewStats } from '../api/analytics.api'
import { AISuggestion } from './ai-suggestion'
import { ConnectedPlatforms } from './connected-platforms'
import { TopStats } from './top-stats'
import { UpcomingPosts } from './upcoming-posts'

function formatLastUpdated(isoDate?: string) {
  if (!isoDate) {
    return 'Not synced'
  }

  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) {
    return 'Not synced'
  }

  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function Overview() {
  const [range, setRange] = useState<'7days' | 'monthly'>('7days')
  const [stats, setStats] = useState<OverviewStats>({
    totalLikes: '0',
    engagementRate: '0%',
    engagementTrend: '0%',
    followersGrowth: '+0',
    scheduledPosts: '0',
  })
  const user = useAuthStore((state) => state.auth.user)
  const userId = user?.userId
  const plan = resolveUserPlan(user)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (!analyticsDataMode.overviewLive) {
          setStats({
            totalLikes: range === '7days' ? '12,458' : '52,140',
            engagementRate: range === '7days' ? '7.4%' : '8.2%',
            engagementTrend: range === '7days' ? '+7%' : '+12%',
            totalFollowers: range === '7days' ? '24,810' : '24,810',
            followersGrowth: range === '7days' ? '+2,350' : '+9,820',
            scheduledPosts: range === '7days' ? '8' : '24',
            lastUpdated: new Date().toISOString(),
          })
          return
        }

        if (!userId) {
          return
        }

        const data = await getOverviewStats(range)
        setStats(data)
      } catch {
        toast.error('Could not load analytics')
      }
    }

    fetchStats()
  }, [range, userId, plan])

  const statsData = [
    {
      title: 'Likes',
      value: stats.totalLikes,
      description: range === '7days' ? 'Last 7 days' : 'Last 30 days',
      icon: Heart,
    },
    {
      title: 'Engagement rate',
      value: stats.engagementRate,
      description: range === '7days' ? 'vs previous 7 days' : 'vs previous 30 days',
      icon: TrendingUp,
      trend: stats.engagementTrend,
      helpText: 'Formula: (likes + comments + views) / impressions * 100',
    },
    {
      title: 'Followers',
      value: stats.totalFollowers ?? '0',
      description: range === '7days' ? 'gained in 7 days' : 'gained in 30 days',
      icon: Users,
      trend: stats.followersGrowth,
    },
    {
      title: 'Scheduled posts',
      value: stats.scheduledPosts,
      description: range === '7days' ? 'Next 7 days' : 'Next 30 days',
      icon: Calendar,
    },
  ]

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-2'>
          <h2 className='text-lg font-semibold'>Overview</h2>
          <span className='text-xs text-muted-foreground tabular-nums'>Updated {formatLastUpdated(stats.lastUpdated)}</span>
        </div>
        <Select
          value={range}
          onValueChange={(value: '7days' | 'monthly') => setRange(value)}
        >
          <SelectTrigger className='w-[160px]'>
            <SelectValue placeholder='Select range' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='7days'>Last 7 days</SelectItem>
            <SelectItem value='monthly'>Last 30 days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Top Stats */}
      <TopStats data={statsData} />

      {/* Connected Platforms */}
      <ConnectedPlatforms />

      {/* Bottom Grid */}
      <div className='grid gap-6 lg:grid-cols-2'>
        {/* Next Scheduled Posts */}
        <UpcomingPosts />

        {/* AI Suggestion */}
        <AISuggestion />
      </div>
    </div>
  )
}
