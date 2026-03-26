import { Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export function ComingSoonBanner() {
  return (
    <div className='relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-600/20 via-purple-600/15 to-pink-600/20 border border-violet-500/20 p-6 text-center'>
      <div className='absolute inset-0 bg-gradient-to-br from-violet-500/5 to-transparent' />
      <div className='relative'>
        <div className='mb-3 flex justify-center'>
          <div className='flex size-12 items-center justify-center rounded-2xl bg-violet-500/20 ring-1 ring-violet-500/30'>
            <Sparkles className='size-6 text-violet-400' />
          </div>
        </div>
        <Badge variant='secondary' className='mb-3 bg-violet-500/15 text-violet-400 border-violet-500/20'>
          Coming Soon
        </Badge>
        <h2 className='text-xl font-bold'>Porus Motion is on its way</h2>
        <p className='mt-2 text-sm text-muted-foreground max-w-md mx-auto'>
          Turn your ideas into scroll-stopping videos — from social reels to cinematic brand films — powered by generative AI.
          We're putting the finishing touches on it now.
        </p>
        <p className='mt-3 text-xs text-muted-foreground/60'>
          Explore the styles below to see what's coming.
        </p>
      </div>
    </div>
  )
}
