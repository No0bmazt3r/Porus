import { formatDistanceToNow } from 'date-fns'
import { History, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { RecentPrompt } from '../types'

interface RecentPromptsCardProps {
  recentPrompts: RecentPrompt[]
  onPromptClick: (text: string) => void
}

export function RecentPromptsCard({ recentPrompts, onPromptClick }: RecentPromptsCardProps) {
  return (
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
            {recentPrompts.length === 0 ? (
              <p className='py-4 text-center text-xs text-muted-foreground'>
                No prompts yet — generate your first image!
              </p>
            ) : (
              recentPrompts.map((item) => (
                <button
                  key={item.id}
                  className='w-full rounded-lg p-2 text-left transition-colors hover:bg-muted'
                  onClick={() => onPromptClick(item.prompt)}
                >
                  <p className='line-clamp-2 text-xs'>{item.prompt}</p>
                  <div className='mt-1 flex items-center justify-between'>
                    <p className='flex items-center gap-1 text-[10px] text-muted-foreground'>
                      <Clock className='size-3' />
                      {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                    </p>
                    {item.status === 'failed' && (
                      <span className='text-[10px] text-destructive'>failed</span>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
