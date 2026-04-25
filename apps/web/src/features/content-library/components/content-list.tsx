import { Image, Video } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { type ContentItem } from '../types'
import { StatusBadge } from './status-badge'

type PlatformBadgeProps = {
  platform: ContentItem['platforms'][number]
}

const platformStyles: Record<ContentItem['platforms'][number], string> = {
  Instagram:
    'bg-pink-50 text-pink-600 border-pink-200 dark:bg-pink-950 dark:text-pink-400 dark:border-pink-800',
  TikTok:
    'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700',
  LinkedIn:
    'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950 dark:text-blue-400 dark:border-blue-800',
  Twitter:
    'bg-sky-50 text-sky-600 border-sky-200 dark:bg-sky-950 dark:text-sky-400 dark:border-sky-800',
  Facebook:
    'bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-400 dark:border-indigo-800',
  Bluesky:
    'bg-sky-50 text-sky-500 border-sky-200 dark:bg-sky-950 dark:text-sky-400 dark:border-sky-800',
  Mastodon:
    'bg-purple-50 text-purple-600 border-purple-200 dark:bg-purple-950 dark:text-purple-400 dark:border-purple-800',
  Reddit:
    'bg-orange-50 text-orange-600 border-orange-200 dark:bg-orange-950 dark:text-orange-400 dark:border-orange-800',
  YouTube:
    'bg-red-50 text-red-600 border-red-200 dark:bg-red-950 dark:text-red-400 dark:border-red-800',
  Tumblr:
    'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-800',
  Pinterest:
    'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950 dark:text-rose-400 dark:border-rose-800',
  Threads:
    'bg-zinc-50 text-zinc-700 border-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:border-zinc-700',
}

function PlatformBadge({ platform }: PlatformBadgeProps) {
  return (
    <Badge
      variant='outline'
      className={cn('text-xs font-medium', platformStyles[platform])}
    >
      {platform}
    </Badge>
  )
}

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
      <div className='grid grid-cols-12 gap-4 border-b bg-muted/50 px-5 py-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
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
              <span className='ml-1 text-[10px] font-bold text-primary'>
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
