import { History, Clock, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { RECENT_PROMPTS, STATS } from '../constants'

interface GeneratorSidebarProps {
  handlePromptClick: (text: string) => void
}

export function GeneratorSidebar({
  handlePromptClick,
}: GeneratorSidebarProps) {
  return (
    <aside className='hidden w-72 shrink-0 lg:block'>
      {/* Stats */}
      <Card className='mb-4'>
        <CardHeader className='pb-2'>
          <CardTitle className='text-sm font-medium'>Usage Stats</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-3 gap-2'>
            {STATS.map((stat) => (
              <div key={stat.label} className='text-center'>
                <div className='mx-auto mb-1 flex size-8 items-center justify-center rounded-lg bg-primary/10'>
                  <stat.icon className='size-4 text-primary' />
                </div>
                <p className='text-lg font-bold'>{stat.value}</p>
                <p className='text-[10px] text-muted-foreground'>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Prompts */}
      <Card>
        <CardHeader className='pb-2'>
          <CardTitle className='flex items-center gap-2 text-sm font-medium'>
            <History className='size-4' />
            Recent Prompts
          </CardTitle>
        </CardHeader>
        <CardContent className='p-0'>
          <ScrollArea className='h-64'>
            <div className='space-y-1 px-4 pb-4'>
              {RECENT_PROMPTS.map((prompt) => (
                <button
                  key={prompt.id}
                  className='w-full rounded-lg p-2 text-left transition-colors hover:bg-muted'
                  onClick={() => handlePromptClick(prompt.text)}
                >
                  <p className='line-clamp-2 text-xs'>{prompt.text}</p>
                  <p className='mt-1 flex items-center gap-1 text-[10px] text-muted-foreground'>
                    <Clock className='size-3' />
                    {prompt.time}
                  </p>
                </button>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Upgrade CTA */}
      <Card className='mt-4 bg-gradient-to-br from-violet-500/10 to-purple-500/10 dark:from-violet-500/20 dark:to-purple-500/20'>
        <CardContent className='p-4'>
          <div className='mb-2 flex size-8 items-center justify-center rounded-lg bg-violet-500'>
            <Zap className='size-4 text-white' />
          </div>
          <h3 className='font-semibold'>Need more credits?</h3>
          <p className='mt-1 text-xs text-muted-foreground'>
            Upgrade to Pro for unlimited generations and exclusive styles.
          </p>
          <Button className='mt-3 w-full gap-2' size='sm'>
            <Zap className='size-3' />
            Upgrade to Pro
          </Button>
        </CardContent>
      </Card>
    </aside>
  )
}
