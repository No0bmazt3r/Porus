import { useState } from 'react'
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

const data = [
  { name: 'Feb 1', likes: 420, followers: 200, engagement: 520 },
  { name: 'Feb 5', likes: 380, followers: 250, engagement: 480 },
  { name: 'Feb 10', likes: 520, followers: 310, engagement: 610 },
  { name: 'Feb 15', likes: 490, followers: 380, engagement: 590 },
  { name: 'Feb 20', likes: 620, followers: 450, engagement: 720 },
  { name: 'Feb 25', likes: 580, followers: 520, engagement: 680 },
  { name: 'Feb 28', likes: 650, followers: 600, engagement: 750 },
]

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

  const currentMetric = metrics.find((m) => m.id === activeMetric) || metrics[1]

  return (
    <Card className='shadow-none'>
      <CardHeader className='flex flex-col gap-4 space-y-0 pb-8 sm:flex-row sm:items-center sm:justify-between'>
        <div className='flex flex-wrap items-center gap-4'>
          <div className='flex items-center gap-2'>
            <span className='text-xs font-medium tracking-wider text-muted-foreground uppercase'>
              Platform:
            </span>
            <Select defaultValue='all'>
              <SelectTrigger className='h-8 w-[140px] text-xs'>
                <SelectValue placeholder='Select platform' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>All Platforms</SelectItem>
                <SelectItem value='instagram'>Instagram</SelectItem>
                <SelectItem value='tiktok'>TikTok</SelectItem>
                <SelectItem value='twitter'>Twitter</SelectItem>
                <SelectItem value='linkedin'>LinkedIn</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className='flex items-center gap-2'>
            <span className='text-xs font-medium tracking-wider text-muted-foreground uppercase'>
              Range:
            </span>
            <Select defaultValue='7days'>
              <SelectTrigger className='h-8 w-[140px] text-xs'>
                <SelectValue placeholder='Select range' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='7days'>Last 7 days</SelectItem>
                <SelectItem value='30days'>Last 30 days</SelectItem>
                <SelectItem value='90days'>Last 90 days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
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

        <div className='h-[350px] w-full'>
          <ResponsiveContainer width='100%' height='100%'>
            <AreaChart
              data={data}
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
