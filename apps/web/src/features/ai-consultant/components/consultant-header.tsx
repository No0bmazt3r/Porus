import { History } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function ConsultantHeader() {
  return (
    <div className='mb-6 flex items-center justify-between px-4 pt-4'>
      <div>
        <h1 className='text-3xl font-bold tracking-tight'>Porus Pulse</h1>
        <p className='mt-2 text-muted-foreground'>
          Get expert brand strategy and business insights powered by AI
        </p>
      </div>
      <Button
        variant='ghost'
        size='icon'
        className='size-10 rounded-full text-muted-foreground/60 transition-colors hover:bg-muted/50 hover:text-foreground'
      >
        <History className='size-6' />
      </Button>
    </div>
  )
}
