import { useEffect, useRef } from 'react'
import { useUser } from '@clerk/clerk-react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { type Message } from '../types'

interface MessageListProps {
  messages: Message[]
  isTyping: boolean
}

export function MessageList({ messages, isTyping }: MessageListProps) {
  const { user } = useUser()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Scroll to the bottom when messages or isTyping changes
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  return (
    <ScrollArea className='min-h-0 flex-1 p-4'>
      <div className='mx-auto flex max-w-[900px] flex-col gap-6 py-4'>
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              'flex w-full gap-3',
              msg.role === 'user'
                ? 'flex-row-reverse justify-start'
                : 'justify-start'
            )}
          >
            {msg.role === 'user' ? (
              <Avatar className='size-7.5 shrink-0'>
                <AvatarImage src={user?.imageUrl} alt={user?.fullName || 'User'} />
                <AvatarFallback className='bg-muted text-primary text-[10px] font-bold'>
                  {(user?.firstName?.[0] || 'U').toUpperCase()}
                </AvatarFallback>
              </Avatar>
            ) : (
              <div className='flex size-7.5 shrink-0 items-center justify-center rounded-full border border-violet-500/20 bg-violet-950/30 text-[10px] font-bold text-violet-400'>
                AI
              </div>
            )}
            <div
              className={cn(
                'max-w-[80%] rounded-[14px] px-4 py-2.5 text-[13px] leading-relaxed shadow-sm',
                msg.role === 'user'
                  ? 'rounded-tr-none bg-muted text-foreground'
                  : 'rounded-tl-none border border-border bg-muted/60 text-foreground'
              )}
            >
              <p className='whitespace-pre-wrap'>{msg.content}</p>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className='flex items-center gap-2 text-muted-foreground'>
            <Loader2 className='size-3 animate-spin text-violet-500' />
            <span className='text-[11px] italic'>Thinking...</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  )
}
