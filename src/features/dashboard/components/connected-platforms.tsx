import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PLATFORMS } from '../constants'

export function ConnectedPlatforms() {
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 300
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      })
    }
  }

  return (
    <Card className='shadow-none'>
      <CardHeader className='flex flex-row items-center justify-between pb-0'>
        <CardTitle className='text-base font-semibold'>
          Connected Platforms
        </CardTitle>
        <div className='flex items-center gap-1'>
          <Button
            variant='ghost'
            size='icon'
            className='size-8 rounded-full border'
            onClick={() => scroll('left')}
          >
            <ChevronLeft className='size-4' />
          </Button>
          <Button
            variant='ghost'
            size='icon'
            className='size-8 rounded-full border'
            onClick={() => scroll('right')}
          >
            <ChevronRight className='size-4' />
          </Button>
        </div>
      </CardHeader>
      <CardContent className='px-5 pt-0'>
        <div className='relative [mask-image:linear-gradient(to_right,black_calc(100%-40px),transparent)]'>
          <div
            ref={scrollContainerRef}
            className='no-scrollbar flex gap-4 overflow-x-auto pt-2 pr-10 pb-6 pl-6'
            style={{ scrollSnapType: 'x mandatory' }}
          >
            {PLATFORMS.map((p) => (
              <div
                key={p.name}
                className='flex min-w-[280px] shrink-0 items-center gap-4 rounded-xl border bg-card p-4 shadow-sm transition-all duration-300 hover:border-primary/20 hover:shadow-md'
                style={{ scrollSnapAlign: 'start' }}
              >
                <div
                  className={cn(
                    'flex size-12 items-center justify-center rounded-xl bg-muted p-2.5',
                    p.color
                  )}
                >
                  <p.icon className='size-full' />
                </div>
                <div className='flex flex-1 flex-col gap-1'>
                  <span className='text-sm leading-none font-bold'>
                    {p.name}
                  </span>
                  <div className='flex items-center gap-2'>
                    <div
                      className={cn(
                        'text-[10px] font-bold tracking-wider uppercase',
                        p.connected
                          ? 'text-green-600'
                          : p.error
                            ? 'text-red-500'
                            : 'text-muted-foreground'
                      )}
                    >
                      {p.connected
                        ? '✓ Connected'
                        : p.error
                          ? '✕ Reconnect'
                          : 'Connect'}
                    </div>
                  </div>
                </div>
                <Button
                  variant='outline'
                  size='sm'
                  className={cn(
                    'h-8 px-3 text-xs font-bold',
                    p.connected &&
                      'border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100 dark:border-blue-700 dark:bg-blue-950 dark:text-blue-300 dark:hover:bg-blue-900',
                    p.error &&
                      'border-red-200 bg-red-50 text-red-600 hover:bg-red-100 dark:border-red-900 dark:bg-red-950 dark:text-red-400 dark:hover:bg-red-900'
                  )}
                >
                  {p.connected ? 'Manage' : 'Connect'}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
