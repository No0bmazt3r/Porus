import { Bot } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { AI_MODELS, CHAT_MODES } from '../constants'

interface ChatHeaderProps {
  chatMode: string
  setChatMode: (mode: string) => void
  model: string
  setModel: (model: string) => void
}

export function ChatHeader({
  chatMode,
  setChatMode,
  model,
  setModel,
}: ChatHeaderProps) {
  const currentMode = CHAT_MODES.find((m) => m.id === chatMode)

  return (
    <div className='flex items-center justify-between border-b px-4 py-3'>
      <div className='flex items-center gap-3'>
        <div className='flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-600'>
          <Bot className='size-5 text-white' />
        </div>
        <div>
          <h1 className='font-semibold'>AI {currentMode?.label}</h1>
          <p className='text-xs text-muted-foreground'>
            {currentMode?.description}
          </p>
        </div>
        <Select value={chatMode} onValueChange={setChatMode}>
          <SelectTrigger className='ml-4 w-36'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CHAT_MODES.map((mode) => (
              <SelectItem key={mode.id} value={mode.id}>
                {mode.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Select value={model} onValueChange={setModel}>
        <SelectTrigger className='w-44'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {AI_MODELS.map((m) => (
            <SelectItem key={m.id} value={m.id}>
              <div className='flex items-center gap-2'>
                {m.name}
                {m.badge && (
                  <Badge variant='secondary' className='px-1 py-0 text-[10px]'>
                    {m.badge}
                  </Badge>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
