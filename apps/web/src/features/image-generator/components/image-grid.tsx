import { ImageOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ImageCard } from './image-card'
import { ImageTableView } from './image-table-view'
import type { GeneratedImage, ViewMode } from '../types'

interface ImageGridProps {
  images: GeneratedImage[]
  view?: ViewMode
  selected: string[]
  onToggleSelect: (id: string) => void
  onToggleFavorite?: (id: string) => void
  onDelete?: (id: string) => void
  onAddToLibrary?: (imageId: string, params: { caption: string; platforms: string[] }) => Promise<void>
}

export function ImageGrid({
  images,
  view = 'grid',
  selected,
  onToggleSelect,
  onToggleFavorite,
  onDelete,
  onAddToLibrary,
}: ImageGridProps) {
  if (images.length === 0) {
    return <EmptyState />
  }

  if (view === 'table') {
    return (
      <ImageTableView
        images={images}
        selected={selected}
        onToggleSelect={onToggleSelect}
        onToggleFavorite={onToggleFavorite}
        onDelete={onDelete}
        onAddToLibrary={onAddToLibrary}
      />
    )
  }

  return (
    <div
      className={cn(
        'grid gap-4',
        view === 'grid'
          ? 'grid-cols-2 md:grid-cols-3'
          : view === 'large'
            ? 'grid-cols-1 md:grid-cols-2'
            : 'grid-cols-1'
      )}
    >
      {images.map((image) => (
        <ImageCard
          key={image.id}
          image={image}
          isLarge={view === 'large'}
          isList={view === 'list'}
          isSelected={selected.includes(image.id)}
          onToggle={() => onToggleSelect(image.id)}
          onToggleFavorite={onToggleFavorite}
          onDelete={onDelete}
          onAddToLibrary={onAddToLibrary}
        />
      ))}
    </div>
  )
}

function EmptyState() {
  return (
    <div className='flex h-64 flex-col items-center justify-center rounded-xl border-2 border-dashed text-center'>
      <ImageOff className='mb-3 size-10 text-muted-foreground/50' />
      <p className='text-sm font-medium text-muted-foreground'>No images generated yet</p>
      <p className='mt-1 text-xs text-muted-foreground/70'>
        Enter a prompt above to create your first image
      </p>
    </div>
  )
}
