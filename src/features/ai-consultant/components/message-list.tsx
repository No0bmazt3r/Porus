import { useEffect, useRef } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils' // Corrected syntax
import { ScrollArea } from '@/components/ui/scroll-area'
import { Message } from '../types'
import { USER } from '../constants'

interface MessageListProps {
  messages: Message[]
  isTyping: boolean
}

export function MessageList({ messages, isTyping }: MessageListProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // We cannot directly scroll to a DOM element when ScrollArea does not forward the ref to the Viewport.
    // The auto-scroll functionality might need to be re-evaluated based on the ScrollArea's API.
    // For now, removing the direct scroll manipulation to fix the 500 error.
  }, [messages])

  return (
    <ScrollArea className='flex-1 p-4 min-h-0'>
      <div className='space-y-4'>
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              'flex gap-3',
              msg.role === 'user' && 'flex-row-reverse'
            )}
          >
            <div
              className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                msg.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-gradient-to-br from-violet-500 to-purple-600 text-white'
              )}
            >
              {msg.role === 'user' ? USER.initials : 'AI'}
            </div>
            <div
              className={cn(
                'max-w-[70%] rounded-2xl px-4 py-2.5 text-sm',
                msg.role === 'user'
                  ? 'rounded-br-md bg-primary text-primary-foreground'
                  : 'rounded-bl-md bg-muted'
              )}
            >
              <p className='whitespace-pre-wrap'>{msg.content}</p>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className='flex items-center gap-2 text-muted-foreground'>
            <Loader2 className='size-4 animate-spin' />
            <span className='text-sm'>AI is thinking...</span>
          </div>
        )}
      </div>
    </ScrollArea>
  )
}
