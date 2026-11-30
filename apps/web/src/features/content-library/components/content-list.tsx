import { Image, Video } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Checkbox } from '@/components/ui/checkbox'
import { type ContentItem } from '../types'
import { PlatformBadge } from '@/features/content-planner/components/platform-badge'
import { StatusBadge } from './status-badge'

type ContentListProps = {
  items: ContentItem[]
  selected: string[]
  onToggleSelect: (id: string) => void
  onOpenPlannerForItem: (id: string) => void
}

export function ContentList({
  items,
  selected,
  onToggleSelect,
  onOpenPlannerForItem,
}: ContentListProps) {
  return (
    <div className='overflow-hidden rounded-2xl border bg-card'>
      <div className='grid grid-cols-12 gap-4 border-b bg-muted/50 px-5 py-3 text-xs font-semibold text-muted-foreground'>
        <div className='col-span-1'>Select</div>
        <div className='col-span-1'>Image</div>
        <div className='col-span-3'>Content</div>
        <div className='col-span-2'>Platforms</div>
        <div className='col-span-2'>Status</div>
        <div className='col-span-1'>Type</div>
        <div className='col-span-1'>Size</div>
        <div className='col-span-1'>Action</div>
      </div>
      {items.map((item) => (
        <div
          key={item.id}
          onClick={() => onToggleSelect(item.id)}
          className={cn(
            'grid cursor-pointer grid-cols-12 items-center gap-4 border-b px-5 py-3.5 transition-colors last:border-0',
            selected.includes(item.id) ? 'bg-accent' : 'hover:bg-muted/30'
          )}
        >
          <div className='col-span-1'>
            <Checkbox
              checked={selected.includes(item.id)}
              onCheckedChange={() => onToggleSelect(item.id)}
              onClick={(event) => event.stopPropagation()}
              aria-label={`Select ${item.title}`}
            />
          </div>
          <div className='col-span-1'>
            <div
              className={cn(
                'flex size-10 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br',
                item.thumbnailUrl && item.type === 'image' ? '' : item.gradient
              )}
            >
              {item.thumbnailUrl && item.type === 'image' ? (
                <img
                  src={item.thumbnailUrl}
                  alt={item.title}
                  className='h-full w-full object-cover'
                  loading='lazy'
                />
              ) : item.type === 'video' ? (
                <Video className='size-4 text-white/90' />
              ) : (
                <Image className='size-4 text-white/90' />
              )}
            </div>
          </div>
          <div className='col-span-3'>
            <p className='truncate text-sm font-medium'>{item.title}</p>
            <p className='truncate text-xs text-muted-foreground'>
              {item.caption}
            </p>
          </div>
          <div className='col-span-2 flex flex-wrap gap-1'>
            {item.platforms.slice(0, 2).map((p) => (
              <PlatformBadge key={p} platform={p} />
            ))}
          </div>
          <div className='col-span-2'>
            <StatusBadge status={item.status} />
          </div>
          <div className='col-span-1 flex items-center gap-1 text-xs text-muted-foreground capitalize'>
            {item.type === 'video' ? (
              <Video className='size-3' />
            ) : (
              <Image className='size-3' />
            )}
            {item.type}
            {item.assetIds.length > 1 && (
              <span className='ml-1 text-xs font-semibold text-primary'>
                (Carousel)
              </span>
            )}
          </div>
          <div className='col-span-1 text-xs text-muted-foreground'>
            {item.size}
          </div>
          <div className='col-span-1'>
            {item.status !== 'Posted' ? (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onOpenPlannerForItem(item.id)
                }}
                className='text-xs font-medium text-primary hover:underline'
              >
                Schedule
              </button>
            ) : (
              <span className='text-xs text-muted-foreground'>Posted</span>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
