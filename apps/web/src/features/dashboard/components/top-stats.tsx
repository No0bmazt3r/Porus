import { type LucideIcon, Info } from 'lucide-react'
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
        <Card key={stat.title} className='gap-2 shadow-none'>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <div className='flex items-center gap-1'>
              <CardTitle className='text-sm font-normal text-muted-foreground'>{stat.title}</CardTitle>
              {stat.helpText ? (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button type='button' className='text-muted-foreground hover:text-foreground' aria-label={`About ${stat.title}`}>
                        <Info className='size-3.5' />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{stat.helpText}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ) : null}
            </div>
          </CardHeader>
          <CardContent>
            <div className='flex items-baseline gap-2'>
              <div className='text-2xl font-medium tabular-nums'>{stat.value}</div>
              {stat.trend && (
                <span className='text-xs text-emerald-700 tabular-nums dark:text-emerald-400'>
                  {stat.trend}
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
