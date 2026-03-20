import { type LucideIcon, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface TopStatsProps {
  data: {
    title: string
    value: string
    description: string
    icon: LucideIcon
    trend?: string
    helpText?: string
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
            <div className='flex items-center gap-1'>
              <CardTitle className='text-sm font-medium'>{stat.title}</CardTitle>
              {stat.helpText ? (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className='cursor-help text-xs text-muted-foreground'>?</span>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{stat.helpText}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ) : null}
            </div>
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
