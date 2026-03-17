import { Lightbulb, LineChart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export function AISuggestion() {
  return (
    <Card className='border-none bg-muted/30 shadow-none'>
      <CardContent className='p-6'>
        <div className='flex items-center gap-2 text-violet-600 dark:text-violet-400'>
          <LineChart className='size-5' />
          <h3 className='font-bold'>AI Suggestion of the Week</h3>
        </div>
        <p className='mt-4 text-[13px] leading-relaxed text-muted-foreground'>
          Your audience engages most at{' '}
          <span className='font-bold text-foreground'>8:00 PM</span>. Post more
          carousel content on{' '}
          <span className='font-bold text-foreground'>Fridays</span> to maximize
          reach.
        </p>

        <div className='mt-6 rounded-xl border border-violet-500/10 bg-background/50 p-4'>
          <div className='flex items-center gap-2'>
            <Lightbulb className='size-4 text-amber-500' />
            <span className='text-xs font-bold'>Quick Tip</span>
          </div>
          <p className='mt-2 text-xs leading-relaxed text-muted-foreground'>
            Videos get 23% more engagement than images this week. Consider
            creating more video content.
          </p>
        </div>

        <Button className='mt-8 w-full bg-violet-600 font-bold hover:bg-violet-700'>
          View Full AI Report
        </Button>
      </CardContent>
    </Card>
  )
}
