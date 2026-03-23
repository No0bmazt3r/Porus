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
            { date: '2026-02-11', label: 'Feb 11', likes: 12, comments: 4, followers: 18, engagement: 6.4 },
            { date: '2026-02-12', label: 'Feb 12', likes: 16, comments: 6, followers: 24, engagement: 7.1 },
            { date: '2026-02-13', label: 'Feb 13', likes: 20, comments: 8, followers: 29, engagement: 8.0 },
            { date: '2026-02-14', label: 'Feb 14', likes: 14, comments: 5, followers: 22, engagement: 6.2 },
            { date: '2026-02-15', label: 'Feb 15', likes: 25, comments: 9, followers: 32, engagement: 9.3 },
            { date: '2026-02-16', label: 'Feb 16', likes: 19, comments: 7, followers: 27, engagement: 7.8 },
            { date: '2026-02-17', label: 'Feb 17', likes: 22, comments: 8, followers: 30, engagement: 8.4 },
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
