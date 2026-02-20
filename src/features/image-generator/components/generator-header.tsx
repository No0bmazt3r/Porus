import { Zap } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export function GeneratorHeader() {
  return (
    <div className='mb-6'>
      <div className='flex items-center gap-2'>
        <h1 className='text-2xl font-bold tracking-tight'>Image Generator</h1>
        <Badge variant='secondary' className='gap-1'>
          <Zap className='size-3' />
          48 credits left
        </Badge>
      </div>
      <p className='text-sm text-muted-foreground'>
        Create stunning visuals for your social media with AI
      </p>
    </div>
  )
}
