import { Zap } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

export function CurrentPlanBanner() {
  return (
    <Card>
      <CardContent className='flex items-center justify-between py-4'>
        <div className='flex items-center gap-4'>
          <div className='flex size-12 items-center justify-center rounded-xl bg-muted'>
            <Zap className='size-5 text-muted-foreground' />
          </div>
          <div>
            <p className='text-xs font-medium tracking-widest text-muted-foreground uppercase'>
              Current Plan
            </p>
            <p className='mt-0.5 text-xl font-semibold'>Free Tier</p>
            <p className='mt-0.5 text-sm text-muted-foreground'>
              You're on the free plan. Upgrade to unlock advanced features.
            </p>
          </div>
        </div>
        <div className='text-right'>
          <Badge
            variant='outline'
            className='gap-1.5 border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-400'
          >
            <span className='inline-block size-1.5 rounded-full bg-green-500' />
            Active
          </Badge>
          <p className='mt-2 text-xs text-muted-foreground'>
            Renews: Never (Free)
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
