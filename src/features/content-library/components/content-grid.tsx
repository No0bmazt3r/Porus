import { Image, Video, Check } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { type ContentItem } from '../data/library-items'
import { StatusBadge } from './status-badge'

type PlatformBadgeProps = {
  platform: ContentItem['platforms'][number]
}

const platformStyles: Record<ContentItem['platforms'][number], string> = {
  Instagram: 'bg-pink-50 text-pink-600 border-pink-200 dark:bg-pink-950 dark:text-pink-400 dark:border-pink-800',
  TikTok: 'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700',
  LinkedIn: 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950 dark:text-blue-400 dark:border-blue-800',
  Twitter: 'bg-sky-50 text-sky-600 border-sky-200 dark:bg-sky-950 dark:text-sky-400 dark:border-sky-800',
  Facebook: 'bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-400 dark:border-indigo-800',
}

function PlatformBadge({ platform }: PlatformBadgeProps) {
  return (
    <Badge variant='outline' className={cn('text-xs font-medium', platformStyles[platform])}>
      {platform}
    </Badge>
  )
}

type ContentGridProps = {
  items: ContentItem[]
  selected: number[]
  onToggleSelect: (id: number) => void
  view?: 'grid' | 'large' | 'list'
}

export function ContentGrid({ 
  items, 
  selected, 
  onToggleSelect,
  view = 'grid'
}: ContentGridProps) {
  return (
    <div className={cn(
      'grid gap-4',
      view === 'grid' ? 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4' : 
      view === 'large' ? 'grid-cols-1 md:grid-cols-2' : 
      'grid-cols-1'
    )}>
      {items.map(item => (
        <div
          key={item.id}
          onClick={() => onToggleSelect(item.id)}
          className={cn(
            'group cursor-pointer overflow-hidden rounded-2xl border-2 bg-card transition-all hover:-translate-y-0.5 hover:shadow-md',
            selected.includes(item.id) ? 'border-primary shadow-md' : 'border-border',
            view === 'list' && 'flex h-32 md:h-40'
          )}
        >
          {/* Thumbnail */}
          <div className={cn(
            'relative bg-gradient-to-br transition-all',
            item.gradient,
            view === 'list' ? 'w-48 md:w-64 shrink-0 h-full' : 'h-36 md:h-44'
          )}>
            {item.type === 'video' && (
              <div className='absolute inset-0 flex items-center justify-center'>
                <div className='flex size-10 items-center justify-center rounded-full bg-black/40 text-white'>
                  ▶
                </div>
              </div>
            )}
            {selected.includes(item.id) && (
              <div className='absolute right-2 top-2 flex size-5 items-center justify-center rounded-full bg-primary'>
                <Check className='size-3 text-primary-foreground' />
              </div>
            )}
            <div className='absolute bottom-2 left-2'>
              <StatusBadge status={item.status} />
            </div>
            <div className='absolute left-2 top-2'>
              <Badge variant='secondary' className='gap-1 bg-black/30 text-white'>
                {item.type === 'video' ? (
                  <>
                    <Video className='size-3' />
                    Video
                  </>
                ) : (
                  <>
                    <Image className='size-3' />
                    Image
                  </>
                )}
              </Badge>
            </div>
          </div>

          {/* Info */}
          <div className={cn(
            'p-3 flex flex-col',
            view === 'list' ? 'justify-center flex-1 min-w-0' : ''
          )}>
            <p className='truncate text-sm font-semibold'>{item.title}</p>
            <p className={cn(
              'mt-0.5 text-xs text-muted-foreground',
              view === 'list' ? 'line-clamp-2' : 'line-clamp-2'
            )}>{item.caption}</p>
            
            <div className='mt-2 flex flex-wrap gap-1'>
              {item.platforms.map(p => (
                <PlatformBadge key={p} platform={p} />
              ))}
            </div>
            
            <div className={cn(
              'mt-auto pt-2 flex items-center justify-between',
              view === 'list' && 'mt-2'
            )}>
              <span className='text-xs text-muted-foreground'>{item.size}</span>
              <button
                onClick={e => {
                  e.stopPropagation()
                }}
                className='text-xs font-medium text-primary hover:underline'
              >
                → Planner
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
