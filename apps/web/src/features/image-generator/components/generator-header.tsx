import { Zap } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import type { CreditsBalance } from '../types'

interface GeneratorHeaderProps {
  credits?: CreditsBalance
}

export function GeneratorHeader({ credits }: GeneratorHeaderProps) {
  return (
    <div className='mb-6'>
      <div className='flex items-center gap-2'>
        <h1 className='text-2xl font-bold tracking-tight'>Porus Canvas</h1>
        {credits !== undefined ? (
          <Badge variant='secondary' className='gap-1'>
            <Zap className='size-3' />
            {credits.balance} credits left
          </Badge>
        ) : (
          <Skeleton className='h-5 w-24 rounded-full' />
        )}
      </div>
      <p className='text-sm text-muted-foreground'>
        Create stunning visuals for your social media with AI
      </p>
    </div>
  )
}
