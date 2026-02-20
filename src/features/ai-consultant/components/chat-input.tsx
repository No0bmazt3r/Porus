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
    <div className='flex flex-col items-center bg-background pt-2 pb-6'>
      <div className='w-full max-w-[800px] px-4'>
        <p className='mb-4 text-center text-[11px] font-medium tracking-wide text-muted-foreground/50'>
          Make sure you agree to our{' '}
          <a className='cursor-pointer underline transition-colors hover:text-foreground'>
            Terms
          </a>{' '}
          and our{' '}
          <a className='cursor-pointer underline transition-colors hover:text-foreground'>
            Privacy Policy
          </a>
        </p>

        <div className='flex flex-col rounded-[20px] border border-border bg-muted/20 transition-all duration-200 focus-within:border-primary/20 focus-within:bg-muted/30 focus-within:ring-4 focus-within:ring-primary/5'>
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder='Type your message here...'
            className='min-h-[60px] w-full resize-none border-0 bg-transparent px-5 pt-4 text-[14px] leading-relaxed shadow-none focus-visible:ring-0'
            rows={1}
          />

          <div className='flex items-center justify-between px-3 pt-1 pb-3'>
            <div className='flex items-center gap-1'>
              <ModelSelector selectedModelId={model} onModelSelect={setModel} />
            </div>

            <div className='flex items-center gap-2'>
              <Button
                variant='ghost'
                size='sm'
                className='h-8 gap-1.5 rounded-lg px-3 text-xs font-semibold text-muted-foreground/70 hover:bg-muted/50 hover:text-foreground'
              >
                <Globe className='size-3.5' />
                Search
              </Button>

              <Button
                variant='ghost'
                size='sm'
                className='h-8 gap-1.5 rounded-lg px-3 text-xs font-semibold text-muted-foreground/70 hover:bg-muted/50 hover:text-foreground'
              >
                <Paperclip className='size-3.5' />
                Attach
              </Button>

              <Button
                onClick={handleSend}
                size='icon'
                disabled={!input.trim() || isTyping}
                className={cn(
                  'size-8 rounded-xl bg-violet-600 shadow-md transition-all hover:bg-violet-500 hover:shadow-lg active:scale-95 disabled:opacity-30 disabled:shadow-none',
                  input.trim() ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
                )}
              >
                <ArrowUp className='size-4 text-white' strokeWidth={3} />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
