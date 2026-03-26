import { useEffect, useState } from 'react'
import {
  Archive,
  Edit2,
  MessageSquare,
  MoreHorizontal,
  Pin,
  Plus,
  Trash2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ScrollArea } from '@/components/ui/scroll-area'
import { apiClient } from '@/lib/api-client'
import { toast } from 'sonner'

interface RecentChatsProps {
  onSelectChat: (chatId: string) => void
  onNewChat: () => void
  currentChatId: string | null
}

interface ChatSession {
  id: string
  title: string
  updatedAt: string
}

export function RecentChats({ onSelectChat, onNewChat, currentChatId }: RecentChatsProps) {
  const [chats, setChats] = useState<ChatSession[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const fetchRecentChats = async () => {
    setIsLoading(true)
    try {
      const response = await apiClient.get('/v1/chat/recent')
      setChats(response.data.data)
    } catch (_err) {
      toast.error('Failed to fetch recent chats')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchRecentChats()
  }, [currentChatId]) // Re-fetch when a new chat is created or selected

  return (
    <div className='hidden h-full w-64 shrink-0 flex-col border-r bg-muted/5 lg:flex'>
      <div className='flex flex-col gap-1 p-4'>
        <button 
          onClick={onNewChat}
          className='flex w-full items-center gap-2.5 rounded-lg bg-muted px-3 py-2 text-[13px] font-medium transition-colors hover:bg-muted/80'
        >
          <Plus className='size-4' />
          New Chat
        </button>
      </div>

      <div className='px-5 py-2 text-[10px] font-bold tracking-wider text-muted-foreground/50 uppercase'>
        Recent
      </div>

      <ScrollArea className='flex-1 px-3'>
        <div className='space-y-1'>
          {isLoading && chats.length === 0 ? (
            <div className='px-2 py-4 text-center text-xs text-muted-foreground'>
              Loading...
            </div>
          ) : chats.length === 0 ? (
            <div className='px-2 py-4 text-center text-xs text-muted-foreground'>
              No recent chats
            </div>
          ) : (
            chats.map((chat) => (
              <div
                key={chat.id}
                className={cn(
                  'group flex w-full items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-muted/50',
                  chat.id === currentChatId ? 'bg-muted/80' : ''
                )}
              >
                <button 
                  onClick={() => onSelectChat(chat.id)}
                  className='flex flex-1 items-center gap-2.5 overflow-hidden text-left text-[13px]'
                >
                  <MessageSquare className='size-4 shrink-0 opacity-50 group-hover:opacity-100' />
                  <span
                    className={cn(
                      'flex-1 truncate',
                      chat.id === currentChatId
                        ? 'font-medium text-foreground'
                        : 'text-muted-foreground group-hover:text-foreground'
                    )}
                  >
                    {chat.title}
                  </span>
                </button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant='ghost'
                      size='icon'
                      className='size-7 opacity-0 group-hover:opacity-100 hover:bg-muted'
                    >
                      <MoreHorizontal className='size-4' />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='start' className='w-40'>
                    <DropdownMenuItem className='gap-2 text-xs'>
                      <Pin className='size-3.5' />
                      Pin chat
                    </DropdownMenuItem>
                    <DropdownMenuItem className='gap-2 text-xs'>
                      <Edit2 className='size-3.5' />
                      Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem className='gap-2 text-xs'>
                      <Archive className='size-3.5' />
                      Archive
                    </DropdownMenuItem>
                    <DropdownMenuItem className='gap-2 text-xs text-destructive focus:text-destructive'>
                      <Trash2 className='size-3.5' />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))
          )}
        </div>
      </ScrollArea>

      <div className='mt-auto border-t p-4'>
        <button className='flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground'>
          <svg
            className='size-4'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth='2'
              d='M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z'
            />
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth='2'
              d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'
            />
          </svg>
          Settings
        </button>
      </div>
    </div>
  )
}
