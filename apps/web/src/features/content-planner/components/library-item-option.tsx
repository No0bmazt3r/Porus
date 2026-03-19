import { Check, Image, Video } from 'lucide-react'
import { cn } from '@/lib/utils'

type DraftLibraryItem = {
  id: string
  title: string
  caption: string
  type: 'image' | 'video'
  thumbnailUrl?: string | null
  assetIds?: string[]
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
  const isCarousel = (item.assetIds?.length ?? 0) > 1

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
      <div className='relative'>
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
        {isCarousel && (
          <div className='absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-primary text-[8px] font-bold text-primary-foreground'>
            {item.assetIds?.length}
          </div>
        )}
      </div>
      <div className='min-w-0 flex-1 overflow-hidden'>
        <p className='truncate text-sm font-medium'>{item.title}</p>
        {isCarousel && (
          <p className='text-[10px] text-primary font-semibold uppercase'>Carousel</p>
        )}
      </div>
      {selected && (
        <div className='flex size-5 shrink-0 items-center justify-center rounded-full bg-primary'>
          <Check className='size-3 text-primary-foreground' />
        </div>
      )}
    </button>
  )
}
