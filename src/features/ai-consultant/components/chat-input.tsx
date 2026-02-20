import { Paperclip, Send, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface ChatInputProps {
  input: string
  setInput: (input: string) => void
  handleSend: () => void
  handleKeyDown: (e: React.KeyboardEvent) => void
  handleFileUpload: () => void
  isTyping: boolean
}

export function ChatInput({
  input,
  setInput,
  handleSend,
  handleKeyDown,
  handleFileUpload,
  isTyping,
}: ChatInputProps) {
  return (
    <div className='border-t p-4'>
      <div className='flex gap-2'>
        <Button variant='outline' size='icon' onClick={handleFileUpload}>
          <Paperclip className='size-4' />
        </Button>
        <div className='relative flex-1'>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder='Ask about brand strategy, content ideas...'
            className='max-h-32 min-h-11 resize-none pr-12'
            rows={1}
          />
          <Button
            onClick={handleSend}
            size='icon'
            disabled={!input.trim() || isTyping}
            className='absolute right-1.5 bottom-1.5 size-8'
          >
            <Send className='size-4' />
          </Button>
        </div>
      </div>
      <p className='mt-2 text-xs text-muted-foreground'>
        <Sparkles className='mr-1 inline size-3' />
        Press Enter to send
      </p>
    </div>
  )
}
