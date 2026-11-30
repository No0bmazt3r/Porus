import { Image, Video, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { type ContentItem } from '../types'
import { PlatformBadge } from '@/features/content-planner/components/platform-badge'
import { StatusBadge } from './status-badge'

type ContentGridProps = {
  items: ContentItem[]
  selected: string[]
  onToggleSelect: (id: string) => void
  onOpenPlannerForItem: (id: string) => void
  view?: 'grid' | 'large' | 'list'
}

export function ContentGrid({
  items,
  selected,
  onToggleSelect,
  onOpenPlannerForItem,
  view = 'grid',
}: ContentGridProps) {
  return (
    <div
      className={cn(
        'grid gap-4',
        view === 'grid'
          ? 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4'
          : view === 'large'
            ? 'grid-cols-1 md:grid-cols-2'
            : 'grid-cols-1'
      )}
    >
      {items.map((item) => (
        <div
          key={item.id}
          onClick={() => onToggleSelect(item.id)}
          className={cn(
            'group cursor-pointer overflow-hidden rounded-2xl border-2 bg-card transition-colors hover:border-foreground/20',
            selected.includes(item.id)
              ? 'border-primary shadow-md'
              : 'border-border',
            view === 'list' && 'flex h-32 md:h-40'
          )}
        >
          {/* Thumbnail */}
          <div
            className={cn(
              'relative overflow-hidden bg-gradient-to-br transition-colors',
              item.thumbnailUrl && item.type === 'image' ? '' : item.gradient,
              view === 'list' ? 'h-full w-48 shrink-0 md:w-64' : 'h-36 md:h-44'
            )}
          >
            {item.thumbnailUrl && item.type === 'image' ? (
              <img
                src={item.thumbnailUrl}
                alt={item.title}
                className='h-full w-full object-cover'
                loading='lazy'
              />
            ) : null}
            {item.type === 'video' && (
              <div className='absolute inset-0 flex items-center justify-center'>
                <div className='flex size-10 items-center justify-center rounded-full bg-black/40 text-white'>
                  ▶
                </div>
              </div>
            )}
            {selected.includes(item.id) && (
              <div className='absolute top-2 right-2 flex size-5 items-center justify-center rounded-full bg-primary'>
                <Check className='size-3 text-primary-foreground' />
              </div>
            )}
            <div className='absolute bottom-2 left-2'>
              <StatusBadge status={item.status} />
            </div>
            <div className='absolute top-2 left-2 flex gap-1'>
              <Badge
                variant='secondary'
                className='gap-1 bg-black/30 text-white'
              >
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
              {item.assetIds.length > 1 && (
                <Badge
                  variant='secondary'
                  className='gap-1 bg-primary/80 text-primary-foreground border-none'
                >
                  Carousel ({item.assetIds.length})
                </Badge>
              )}
            </div>
          </div>

          {/* Info */}
          <div
            className={cn(
              'flex flex-col p-3',
              view === 'list' ? 'min-w-0 flex-1 justify-center' : ''
            )}
          >
            <p className='truncate text-sm font-semibold'>{item.title}</p>
            <p
              className={cn(
                'mt-0.5 text-xs text-muted-foreground',
                view === 'list' ? 'line-clamp-2' : 'line-clamp-2'
              )}
            >
              {item.caption}
            </p>

            <div className='mt-2 flex flex-wrap gap-1'>
              {item.platforms.map((p) => (
                <PlatformBadge key={p} platform={p} />
              ))}
            </div>

            <div
              className={cn(
                'mt-auto flex items-center justify-between pt-2',
                view === 'list' && 'mt-2'
              )}
            >
              <span className='text-xs text-muted-foreground'>{item.size}</span>
              {item.status !== 'Posted' ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onOpenPlannerForItem(item.id)
                  }}
                  className='text-xs font-medium text-primary hover:underline'
                >
                  → Planner
                </button>
              ) : (
                <span className='text-xs text-muted-foreground'>Posted</span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
