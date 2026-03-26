import { Grid3x3, TrendingUp, Zap } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { UsageStats } from '../types'

interface StatsCardProps {
  stats?: UsageStats
}

export function StatsCard({ stats }: StatsCardProps) {
  return (
    <Card className='mb-4'>
      <CardHeader className='pb-2'>
        <CardTitle className='text-sm font-medium'>Usage Stats</CardTitle>
      </CardHeader>
      <CardContent>
        {stats ? (
          <div className='grid grid-cols-3 gap-2'>
            <StatItem icon={Grid3x3} value={String(stats.totalGenerated)} label='Images' />
            <StatItem icon={TrendingUp} value={String(stats.thisMonth)} label='This Month' />
            <StatItem icon={Zap} value={String(stats.totalSpent)} label='Credits Used' />
          </div>
        ) : (
          <div className='grid grid-cols-3 gap-2'>
            {[0, 1, 2].map((i) => (
              <div key={i} className='flex flex-col items-center gap-1'>
                <Skeleton className='size-8 rounded-lg' />
                <Skeleton className='h-5 w-8' />
                <Skeleton className='h-3 w-12' />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function StatItem({
  icon: Icon,
  value,
  label,
}: {
  icon: React.ElementType
  value: string
  label: string
}) {
  return (
    <div className='text-center'>
      <div className='mx-auto mb-1 flex size-8 items-center justify-center rounded-lg bg-primary/10'>
        <Icon className='size-4 text-primary' />
      </div>
      <p className='text-lg font-bold'>{value}</p>
      <p className='text-[10px] text-muted-foreground'>{label}</p>
    </div>
  )
}
