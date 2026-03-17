import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'

type StorageIndicatorProps = {
  usedBytes: number
}

export function StorageIndicator({ usedBytes }: StorageIndicatorProps) {
  const used = Number((usedBytes / (1024 * 1024)).toFixed(1))
  const total = 500
  const percentage = Math.round((used / total) * 100)

  return (
    <Card>
      <CardContent className='flex items-center justify-between py-5'>
        <div className='flex-1'>
          <div className='mb-2 flex items-center justify-between'>
            <p className='text-sm font-medium'>Storage Used</p>
            <p className='text-sm text-muted-foreground'>
              {used} MB{' '}
              <span className='text-muted-foreground/60'>/ {total} MB</span>
            </p>
          </div>
          <Progress value={percentage} className='h-2' />
          <p className='mt-1.5 text-xs text-muted-foreground'>
            {percentage}% used ·{' '}
            <span className='cursor-pointer text-primary hover:underline'>
              Upgrade to Pro for 10GB →
            </span>
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
