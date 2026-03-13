import { type LucideIcon, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface TopStatsProps {
  data: {
    title: string
    value: string
    description: string
    icon: LucideIcon
    trend?: string
  }[]
}

export function TopStats({ data }: TopStatsProps) {
  return (
    <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
      {data.map((stat) => (
        <Card
          key={stat.title}
          className='transition-all duration-300 hover:-translate-y-1 hover:shadow-lg'
        >
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>{stat.title}</CardTitle>
            <stat.icon className='size-4 text-muted-foreground' />
          </CardHeader>
          <CardContent>
            <div className='flex items-baseline gap-2'>
              <div className='text-2xl font-bold'>{stat.value}</div>
              {stat.trend && (
                <span className='flex items-center text-xs font-medium text-green-600'>
                  {stat.trend}
                  <TrendingUp className='ms-0.5 size-3' />
                </span>
              )}
            </div>
            <p className='text-xs text-muted-foreground'>{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
