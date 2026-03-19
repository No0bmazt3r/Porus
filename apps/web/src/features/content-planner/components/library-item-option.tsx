import { Check, Image, Video } from 'lucide-react'
import { cn } from '@/lib/utils'

type DraftLibraryItem = {
  id: string
  title: string
  caption: string
  type: 'image' | 'video'
  thumbnailUrl?: string | null
}

type LibraryItemOptionProps = {
  item: DraftLibraryItem
  selected: boolean
  onSelect: () => void
}

export function LibraryItemOption({
  item,
  selected,
  onSelect,
}: LibraryItemOptionProps) {
  const showImageThumb = item.type === 'image' && Boolean(item.thumbnailUrl)

  return (
    <button
      type='button'
      onClick={onSelect}
      className={cn(
        'flex w-full items-center gap-3 overflow-hidden rounded-lg border p-2.5 text-left transition-colors',
        selected
          ? 'border-primary bg-primary/5'
          : 'border-transparent hover:bg-muted/50'
      )}
    >
      {showImageThumb ? (
        <img
          src={item.thumbnailUrl ?? undefined}
          alt={item.title}
          className='size-10 shrink-0 rounded-lg object-cover'
        />
      ) : (
        <div className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground'>
          {item.type === 'video' ? (
            <Video className='size-4' />
          ) : (
            <Image className='size-4' />
          )}
        </div>
      )}
      <div className='min-w-0 flex-1 overflow-hidden'>
        <p className='truncate text-sm font-medium'>{item.title}</p>
        <p className='truncate text-xs text-muted-foreground'>{item.caption}</p>
      </div>
      {selected && (
        <div className='flex size-5 shrink-0 items-center justify-center rounded-full bg-primary'>
          <Check className='size-3 text-primary-foreground' />
        </div>
      )}
    </button>
  )
}
