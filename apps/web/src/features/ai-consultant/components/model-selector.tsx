import * as React from 'react'
import { ChevronDown, Filter, Search, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { AI_MODELS } from '../constants'

interface ModelSelectorProps {
  selectedModelId: string
  onModelSelect: (id: string) => void
}

const PROVIDERS = [
  { id: 'favorites', label: '★', title: 'Favorites' },
  { id: 'openai', label: '⊙', title: 'OpenAI' },
  { id: 'anthropic', label: 'A', title: 'Anthropic' },
  { id: 'google', label: 'G', title: 'Google' },
  { id: 'meta', label: 'M', title: 'Meta' },
]

export function ModelSelector({
  selectedModelId,
  onModelSelect,
}: ModelSelectorProps) {
  const [open, setOpen] = React.useState(false)
  const [activeProvider, setActiveProvider] = React.useState('favorites')
  const selectedModel =
    AI_MODELS.find((m) => m.id === selectedModelId) || AI_MODELS[0]

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant='ghost'
          size='sm'
          className='h-8 gap-1.5 px-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
        >
          <span>{selectedModel.name}</span>
          <span className='text-[10px] font-bold text-amber-500'>$$$</span>
          <ChevronDown
            className={cn('size-3 transition-transform', open && 'rotate-180')}
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align='start'
        className='w-[440px] overflow-hidden border-border bg-popover p-0 shadow-2xl'
      >
        {/* Search and Filter */}
        <div className='flex items-center gap-2 border-b border-border px-3 py-1'>
          <Search className='size-3.5 text-muted-foreground' />
          <input
            placeholder='Search models...'
            className='flex-1 bg-transparent py-2 text-xs outline-none placeholder:text-muted-foreground'
          />
          <Button
            variant='ghost'
            size='icon'
            className='size-7 text-muted-foreground'
          >
            <Filter className='size-3.5' />
          </Button>
        </div>

        <div className='flex h-[320px]'>
          {/* Provider Sidebar */}
          <div className='flex w-12 flex-col items-center gap-1 border-r border-border py-2'>
            {PROVIDERS.map((p) => (
              <button
                key={p.id}
                onClick={() => setActiveProvider(p.id)}
                className={cn(
                  'flex size-8 items-center justify-center rounded-lg text-[11px] font-bold transition-colors',
                  activeProvider === p.id
                    ? 'border border-violet-500/30 bg-muted text-violet-400'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
                title={p.title}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Model List */}
          <ScrollArea className='flex-1'>
            <div className='p-2'>
              <div className='mb-2 px-2 text-[10px] font-bold tracking-wider text-muted-foreground/50 uppercase'>
                {activeProvider === 'favorites' ? '⭐ Favorites' : 'All Models'}
              </div>
              <div className='space-y-1'>
                {AI_MODELS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      onModelSelect(m.id)
                      setOpen(false)
                    }}
                    className={cn(
                      'flex w-full items-start gap-3 rounded-xl p-2 text-left transition-colors',
                      selectedModelId === m.id
                        ? 'bg-muted/80 ring-1 ring-border'
                        : 'hover:bg-muted/50'
                    )}
                  >
                    <div className='flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-[10px] font-bold'>
                      {m.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div className='min-w-0 flex-1'>
                      <div className='flex items-center gap-1.5'>
                        <span className='truncate text-xs font-semibold'>
                          {m.name}
                        </span>
                        <span className='text-[10px] font-bold text-amber-500'>
                          $$
                        </span>
                        {m.badge && (
                          <span className='rounded-sm bg-emerald-500/10 px-1 py-0.5 text-[8px] font-bold text-emerald-500 uppercase'>
                            New
                          </span>
                        )}
                      </div>
                      <p className='mt-0.5 truncate text-[10px] text-muted-foreground'>
                        Capable model for creative and technical tasks.
                      </p>
                    </div>
                    <div className='flex items-center gap-1 opacity-40'>
                      <Star className='size-3' />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </ScrollArea>
        </div>
      </PopoverContent>
    </Popover>
  )
}
