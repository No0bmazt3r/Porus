import { ArrowUp, Globe, Paperclip } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ModelSelector } from './model-selector'

interface ChatInputProps {
  input: string
  setInput: (input: string) => void
  handleSend: () => void
  handleKeyDown: (e: React.KeyboardEvent) => void
  isTyping: boolean
  model: string
  setModel: (model: string) => void
}

export function ChatInput({
  input,
  setInput,
  handleSend,
  handleKeyDown,
  isTyping,
  model,
  setModel,
}: ChatInputProps) {
  return (
    <div className='flex flex-col items-center bg-background p-4 pt-3'>
      <p className='mb-3 text-center text-[11px] text-muted-foreground/60'>
        Make sure you agree to our{' '}
        <a className='cursor-pointer underline hover:text-primary'>Terms</a> and
        our{' '}
        <a className='cursor-pointer underline hover:text-primary'>
          Privacy Policy
        </a>
      </p>

      <div className='flex w-full max-w-[900px] flex-col rounded-xl border border-border bg-muted/20 transition-all focus-within:border-primary/30 focus-within:ring-1 focus-within:ring-primary/10'>
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='Type your message here...'
          className='min-h-[52px] w-full resize-none border-0 bg-transparent px-4 pt-3.5 shadow-none focus-visible:ring-0'
          rows={1}
        />

        <div className='flex items-center justify-between px-2 pt-1 pb-2'>
          <div className='flex items-center gap-1'>
            <ModelSelector selectedModelId={model} onModelSelect={setModel} />
          </div>

          <div className='flex items-center gap-1.5'>
            <Button
              variant='ghost'
              size='sm'
              className='h-8 gap-1.5 px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
            >
              <Globe className='size-3.5' />
              Search
            </Button>

            <Button
              variant='ghost'
              size='sm'
              className='h-8 gap-1.5 px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
            >
              <Paperclip className='size-3.5' />
              Attach
            </Button>

            <Button
              onClick={handleSend}
              size='icon'
              disabled={!input.trim() || isTyping}
              className={cn(
                'size-8 rounded-lg bg-violet-600 transition-all hover:bg-violet-500 active:scale-95',
                !input.trim() && 'bg-muted text-muted-foreground opacity-50'
              )}
            >
              <ArrowUp className='size-4 text-white' />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
