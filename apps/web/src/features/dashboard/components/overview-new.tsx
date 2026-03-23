import { useEffect, useState } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Heart, TrendingUp, Users, Calendar } from 'lucide-react'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/auth-store'
import { getOverviewStats, type OverviewStats } from '../api/analytics.api'
import { STATS } from '../constants'
import { AISuggestion } from './ai-suggestion'
import { ConnectedPlatforms } from './connected-platforms'
import { TopStats } from './top-stats'
import { UpcomingPosts } from './upcoming-posts'

export function Overview() {
  const [range, setRange] = useState<'7days' | 'monthly'>('7days')
  const [stats, setStats] = useState<OverviewStats | null>(null)
  const { auth } = useAuthStore()
  const userId = auth.user?.userId
  const plan: 'free' | 'pro' | 'enterprise' = 'free'

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (!userId) {
          setStats(null)
          return
        }

        const data = await getOverviewStats(range)
        setStats(data)
      } catch {
        toast.error('Failed to load analytics data')
      }
    }

    fetchStats()
  }, [range, userId, plan])

  const statsData = stats
    ? [
        {
          title: 'Total Likes',
          value: stats.totalLikes,
          description: range === '7days' ? 'Last 7 days' : 'Last 30 days',
          icon: Heart,
        },
        {
          title: 'Engagement Rate',
          value: stats.engagementRate,
          description: range === '7days' ? 'Last 7 days' : 'Last 30 days',
          icon: TrendingUp,
          trend: stats.engagementTrend,
        },
        {
          title: 'Followers Growth',
          value: stats.followersGrowth,
          description: range === '7days' ? 'Last 7 days' : 'Last 30 days',
          icon: Users,
        },
        {
          title: 'Scheduled Posts',
          value: stats.scheduledPosts,
          description: range === '7days' ? 'Next 7 days' : 'Next 30 days',
          icon: Calendar,
        },
      ]
    : STATS[range]

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h2 className='text-lg font-bold tracking-tight'>Overview</h2>
        <Select
          value={range}
          onValueChange={(value: '7days' | 'monthly') => setRange(value)}
        >
          <SelectTrigger className='w-[160px]'>
            <SelectValue placeholder='Select range' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='7days'>Last 7 days</SelectItem>
            <SelectItem value='monthly'>Monthly</SelectItem>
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
