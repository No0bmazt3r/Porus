import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Heart, Users, TrendingUp, Layout } from 'lucide-react'
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { analyticsDataMode } from '@/config/analytics-data-mode'
import { useIntegrationsCatalog } from '@/features/settings/integrations/hooks/use-integrations-catalog'
import { resolveUserPlan } from '@/lib/user-plan'
import { useAuthStore } from '@/stores/auth-store'
import {
  getPerformanceSeries,
  type AnalyticsPlatform,
  type PerformancePoint,
} from '../api/analytics.api'

const metrics = [
  {
    id: 'all',
    label: 'All',
    icon: Layout,
    color: 'bg-slate-600',
    stroke: '#475569',
    fill: 'colorAll',
  },
  {
    id: 'engagement',
    label: 'Engagement',
    icon: TrendingUp,
    color: 'bg-indigo-600',
    stroke: '#4f46e5',
    fill: 'colorEng',
  },
  {
    id: 'likes',
    label: 'Likes',
    icon: Heart,
    color: 'bg-rose-500',
    stroke: '#f43f5e',
    fill: 'colorLikes',
  },
  {
    id: 'followers',
    label: 'Followers',
    icon: Users,
    color: 'bg-emerald-500',
    stroke: '#10b981',
    fill: 'colorFollowers',
  },
]

export function PerformanceChart() {
  const [activeMetric, setActiveMetric] = useState('all')
  const [platform, setPlatform] = useState<AnalyticsPlatform>('all')
  const [range, setRange] = useState<'7days' | 'monthly'>('7days')
  const [series, setSeries] = useState<PerformancePoint[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { apps } = useIntegrationsCatalog()
  const user = useAuthStore((state) => state.auth.user)
  const userId = user?.userId
  const plan = resolveUserPlan(user)

  const connectedPlatforms = Array.from(
    new Set(
      apps
        .filter((app) => app.connected)
        .map((app) => (app.slug ?? app.name).toLowerCase())
    )
  )

  useEffect(() => {
    const fetchSeries = async () => {
      try {
        setIsLoading(true)

        if (!analyticsDataMode.performanceLive) {
          setSeries([
            { date: '2026-02-26', label: 'Feb 26', likes: 310, comments: 38, followers: 420, engagement: 6.1 },
            { date: '2026-02-27', label: 'Feb 27', likes: 275, comments: 31, followers: 390, engagement: 5.7 },
            { date: '2026-02-28', label: 'Feb 28', likes: 340, comments: 44, followers: 460, engagement: 6.8 },
            { date: '2026-03-01', label: 'Mar 1',  likes: 410, comments: 52, followers: 510, engagement: 7.4 },
            { date: '2026-03-02', label: 'Mar 2',  likes: 388, comments: 47, followers: 495, engagement: 7.1 },
            { date: '2026-03-03', label: 'Mar 3',  likes: 455, comments: 61, followers: 570, engagement: 8.2 },
            { date: '2026-03-04', label: 'Mar 4',  likes: 520, comments: 74, followers: 630, engagement: 9.0 },
            { date: '2026-03-05', label: 'Mar 5',  likes: 490, comments: 68, followers: 605, engagement: 8.6 },
            { date: '2026-03-06', label: 'Mar 6',  likes: 365, comments: 42, followers: 480, engagement: 6.9 },
            { date: '2026-03-07', label: 'Mar 7',  likes: 418, comments: 55, followers: 530, engagement: 7.5 },
            { date: '2026-03-08', label: 'Mar 8',  likes: 502, comments: 70, followers: 620, engagement: 8.8 },
            { date: '2026-03-09', label: 'Mar 9',  likes: 475, comments: 64, followers: 595, engagement: 8.3 },
            { date: '2026-03-10', label: 'Mar 10', likes: 540, comments: 78, followers: 660, engagement: 9.4 },
            { date: '2026-03-11', label: 'Mar 11', likes: 610, comments: 89, followers: 730, engagement: 10.2 },
            { date: '2026-03-12', label: 'Mar 12', likes: 580, comments: 83, followers: 700, engagement: 9.8 },
            { date: '2026-03-13', label: 'Mar 13', likes: 430, comments: 57, followers: 545, engagement: 7.7 },
            { date: '2026-03-14', label: 'Mar 14', likes: 395, comments: 50, followers: 505, engagement: 7.2 },
            { date: '2026-03-15', label: 'Mar 15', likes: 460, comments: 63, followers: 575, engagement: 8.1 },
            { date: '2026-03-16', label: 'Mar 16', likes: 510, comments: 72, followers: 635, engagement: 8.9 },
            { date: '2026-03-17', label: 'Mar 17', likes: 488, comments: 66, followers: 612, engagement: 8.5 },
            { date: '2026-03-18', label: 'Mar 18', likes: 555, comments: 80, followers: 675, engagement: 9.5 },
            { date: '2026-03-19', label: 'Mar 19', likes: 625, comments: 92, followers: 750, engagement: 10.6 },
            { date: '2026-03-20', label: 'Mar 20', likes: 600, comments: 87, followers: 720, engagement: 10.1 },
            { date: '2026-03-21', label: 'Mar 21', likes: 445, comments: 59, followers: 560, engagement: 7.9 },
            { date: '2026-03-22', label: 'Mar 22', likes: 412, comments: 54, followers: 525, engagement: 7.4 },
            { date: '2026-03-23', label: 'Mar 23', likes: 478, comments: 66, followers: 595, engagement: 8.4 },
            { date: '2026-03-24', label: 'Mar 24', likes: 530, comments: 75, followers: 650, engagement: 9.1 },
            { date: '2026-03-25', label: 'Mar 25', likes: 570, comments: 82, followers: 695, engagement: 9.8 },
            { date: '2026-03-26', label: 'Mar 26', likes: 645, comments: 95, followers: 775, engagement: 11.0 },
            { date: '2026-03-27', label: 'Mar 27', likes: 680, comments: 101, followers: 810, engagement: 11.4 },
          ])
          return
        }

        if (!userId) {
          setSeries([])
          return
        }

        const data = await getPerformanceSeries(range, platform)
        setSeries(data)
      } catch {
        toast.error('Failed to load performance analytics.')
        setSeries([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchSeries()
  }, [userId, plan, range, platform])

  const chartData = useMemo(
    () => series.map((point) => ({
      name: point.label,
      likes: point.likes,
      followers: point.followers,
      engagement: point.engagement,
    })),
    [series]
  )

  const currentMetric = metrics.find((m) => m.id === activeMetric) || metrics[1]

  return (
    <Card className='shadow-none'>
      <CardHeader className='flex flex-col gap-4 space-y-0 pb-8 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex flex-wrap items-center gap-4'>
          <div className='flex items-center gap-2'>
            <span className='text-xs font-medium tracking-wider text-muted-foreground uppercase'>
              Platform:
            </span>
            <Select value={platform} onValueChange={(value) => setPlatform(value as AnalyticsPlatform)}>
              <SelectTrigger className='h-8 w-[140px] text-xs'>
                <SelectValue placeholder='Select platform' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>All Platforms</SelectItem>
                {connectedPlatforms.map((platform) => (
                  <SelectItem key={platform} value={platform}>
                    {platform === 'tiktok'
                      ? 'TikTok'
                      : platform === 'linkedin'
                        ? 'LinkedIn'
                        : platform === 'youtube'
                          ? 'YouTube'
                          : platform.charAt(0).toUpperCase() + platform.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className='flex items-center gap-2'>
            <span className='text-xs font-medium tracking-wider text-muted-foreground uppercase'>
              Range:
            </span>
            <Select value={range} onValueChange={(value) => setRange(value as '7days' | 'monthly')}>
              <SelectTrigger className='h-8 w-[140px] text-xs'>
                <SelectValue placeholder='Select range' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='7days'>Last 7 days</SelectItem>
                <SelectItem value='monthly'>Last 30 days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className='mb-6 rounded-lg border border-dashed p-6 text-sm text-muted-foreground'>
            Loading performance analytics...
          </div>
        ) : null}

        {!isLoading && chartData.length === 0 ? (
          <div className='mb-6 rounded-lg border border-dashed p-6 text-sm text-muted-foreground'>
            No performance data available for the selected platform and range.
          </div>
        ) : null}

        <div className='mb-6 flex flex-wrap gap-2'>
          {metrics.map((m) => (
            <Button
              key={m.id}
              variant={activeMetric === m.id ? 'default' : 'outline'}
              size='sm'
              className={cn(
                'h-9 gap-2 rounded-lg px-4 font-bold transition-all',
                activeMetric === m.id
                  ? m.color + ' text-white hover:opacity-90'
                  : 'text-muted-foreground'
              )}
              onClick={() => setActiveMetric(m.id)}
            >
              <m.icon className='size-4' />
              {m.label}
            </Button>
          ))}
        </div>

        <p className='mb-4 text-xs text-muted-foreground'>
          Engagement uses (likes + comments + reach) / impressions * 100.
        </p>

        <div className='h-[350px] w-full'>
          <ResponsiveContainer width='100%' height='100%'>
            <AreaChart
              data={chartData}
              margin={{ top: 5, right: 5, left: 0, bottom: 5 }}
            >
              <defs>
                <linearGradient id='colorEng' x1='0' y1='0' x2='0' y2='1'>
                  <stop offset='5%' stopColor='#4f46e5' stopOpacity={0.1} />
                  <stop offset='95%' stopColor='#4f46e5' stopOpacity={0} />
                </linearGradient>
                <linearGradient id='colorLikes' x1='0' y1='0' x2='0' y2='1'>
                  <stop offset='5%' stopColor='#f43f5e' stopOpacity={0.1} />
                  <stop offset='95%' stopColor='#f43f5e' stopOpacity={0} />
                </linearGradient>
                <linearGradient id='colorFollowers' x1='0' y1='0' x2='0' y2='1'>
                  <stop offset='5%' stopColor='#10b981' stopOpacity={0.1} />
                  <stop offset='95%' stopColor='#10b981' stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray='3 3'
                vertical={false}
                stroke='#f0f0f0'
              />
              <XAxis
                dataKey='name'
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#94a3b8' }}
                dy={10}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#94a3b8' }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: 'none',
                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                }}
              />
              {activeMetric === 'all' ? (
                <>
                  <Area
                    type='monotone'
                    dataKey='engagement'
                    stroke='#4f46e5'
                    strokeWidth={3}
                    fillOpacity={1}
                    fill='url(#colorEng)'
                    isAnimationActive={true}
                    animationDuration={800}
                    dot={{
                      r: 4,
                      fill: '#4f46e5',
                      strokeWidth: 2,
                      stroke: '#fff',
                    }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                  <Area
                    type='monotone'
                    dataKey='likes'
                    stroke='#f43f5e'
                    strokeWidth={3}
                    fillOpacity={1}
                    fill='url(#colorLikes)'
                    isAnimationActive={true}
                    animationDuration={800}
                    dot={{
                      r: 4,
                      fill: '#f43f5e',
                      strokeWidth: 2,
                      stroke: '#fff',
                    }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                  <Area
                    type='monotone'
                    dataKey='followers'
                    stroke='#10b981'
                    strokeWidth={3}
                    fillOpacity={1}
                    fill='url(#colorFollowers)'
                    isAnimationActive={true}
                    animationDuration={800}
                    dot={{
                      r: 4,
                      fill: '#10b981',
                      strokeWidth: 2,
                      stroke: '#fff',
                    }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </>
              ) : (
                <Area
                  key='single-metric'
                  type='monotone'
                  dataKey={activeMetric}
                  stroke={currentMetric.stroke}
                  strokeWidth={3}
                  fillOpacity={1}
                  fill={`url(#${currentMetric.fill})`}
                  isAnimationActive={true}
                  animationDuration={800}
                  dot={{
                    r: 4,
                    fill: currentMetric.stroke,
                    strokeWidth: 2,
                    stroke: '#fff',
                  }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
