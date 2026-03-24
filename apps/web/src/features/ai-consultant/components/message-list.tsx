import { useEffect, useRef } from 'react'
import { useUser } from '@clerk/clerk-react'
import { Loader2 } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useTheme } from '@/context/theme-provider'
import { type Message } from '../types'

interface MessageListProps {
  messages: Message[]
  isTyping: boolean
}

export function MessageList({ messages, isTyping }: MessageListProps) {
  const { user } = useUser()
  const { resolvedTheme } = useTheme()
  const bottomRef = useRef<HTMLDivElement>(null)

  const porusLogo = resolvedTheme === 'dark' 
    ? '/images/favicon_light.png' 
    : '/images/favicon.png'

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
              <Avatar className='size-8 shrink-0 border border-border shadow-sm'>
                <AvatarImage src={user?.imageUrl} alt={user?.fullName || 'User'} />
                <AvatarFallback className='bg-muted text-primary text-[10px] font-bold'>
                  {(user?.firstName?.[0] || 'U').toUpperCase()}
                </AvatarFallback>
              </Avatar>
            ) : (
              <Avatar className='size-8 shrink-0 border border-violet-500/20 shadow-sm'>
                <AvatarImage src={porusLogo} alt='Porus AI' className='p-1' />
                <AvatarFallback className='bg-violet-950/30 text-[10px] font-bold text-violet-400'>
                  AI
                </AvatarFallback>
              </Avatar>
            )}
            <div
              className={cn(
                'max-w-[85%] rounded-[18px] px-4 py-3 text-[13.5px] leading-relaxed transition-all',
                msg.role === 'user'
                  ? 'rounded-tr-none bg-muted/50 text-foreground shadow-sm'
                  : 'rounded-tl-none border border-border bg-background text-foreground shadow-sm'
              )}
            >
              {msg.role === 'assistant' ? (
                <div className={cn(
                  'prose prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-muted/20',
                  resolvedTheme === 'dark' ? 'prose-invert' : ''
                )}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </ReactMarkdown>
                </div>
              ) : (
                <div className='whitespace-pre-wrap'>{msg.content}</div>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className='flex items-center gap-3 text-muted-foreground'>
            <div className='flex size-8 shrink-0 items-center justify-center rounded-full border border-violet-500/10 bg-muted/50'>
              <Loader2 className='size-3.5 animate-spin text-violet-500' />
            </div>
            <span className='text-[11px] font-medium italic opacity-70'>Porus is thinking...</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  )
}
