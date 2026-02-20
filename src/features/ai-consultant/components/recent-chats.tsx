import { MoreVertical } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { RECENT_CHATS } from '../constants'

export function RecentChats() {
  return (
    <div className='hidden h-full w-72 shrink-0 flex-col overflow-hidden lg:flex'>
      <div className='flex items-center justify-between px-4 py-3'>
        <h2 className='font-semibold'>Recent Chats</h2>
        <Button variant='ghost' size='icon' className='size-8'>
          <MoreVertical className='size-4' />
        </Button>
      </div>

      <ScrollArea className='flex-1 p-2'>
        <div className='space-y-1'>
          {RECENT_CHATS.map((chat) => (
            <button
              key={chat.id}
              className={cn(
                'flex w-full flex-col gap-1 rounded-lg px-3 py-2 text-left transition-colors hover:bg-muted/50',
                chat.id === 1 && 'bg-muted'
              )}
            >
              <div className='flex items-center justify-between gap-2'>
                <span className='truncate text-sm font-semibold'>
                  {chat.title}
                </span>
                <span className='shrink-0 text-[10px] text-muted-foreground'>
                  {chat.date}
                </span>
              </div>
              <p className='line-clamp-2 text-xs text-muted-foreground'>
                {chat.lastMessage}
              </p>
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
