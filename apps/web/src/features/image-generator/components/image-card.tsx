import { useState } from 'react'
import { format } from 'date-fns'
import { Download, Copy, Trash2, MoreHorizontal, Loader2, ImageOff, Heart, Star, Library } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { AddToLibraryDialog } from './add-to-library-dialog'
import { pickGradient } from '../constants'
import type { GeneratedImage } from '../types'

interface ImageCardProps {
  image: GeneratedImage
  isLarge?: boolean
  isList?: boolean
  isSelected: boolean
  onToggle: () => void
  onToggleFavorite?: (id: string) => void
  onDelete?: (id: string) => void
  onAddToLibrary?: (imageId: string, params: { caption: string; platforms: string[] }) => Promise<void>
}

async function copyImageToClipboard(url: string) {
  try {
    const res = await fetch(url)
    const blob = await res.blob()
    await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })])
  } catch {
    await navigator.clipboard.writeText(url)
  }
}

function downloadImage(url: string, id: string) {
  const a = document.createElement('a')
  a.href = url
  a.download = `${id}.png`
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
  a.click()
}

export function ImageCard({
  image,
  isLarge,
  isList,
  isSelected,
  onToggle,
  onToggleFavorite,
  onDelete,
  onAddToLibrary,
}: ImageCardProps) {
  const [showAddDialog, setShowAddDialog] = useState(false)
  const isGenerating = image.status === 'generating'
  const isFailed = image.status === 'failed'
  const gradient = pickGradient(parseInt(image.id.replace(/\D/g, '').slice(-6) || '0', 10))

  return (
    <div
      onClick={onToggle}
      className={cn(
        'group relative cursor-pointer overflow-hidden rounded-xl border-2 bg-card transition-all hover:-translate-y-0.5 hover:shadow-lg',
        isSelected ? 'border-primary shadow-md' : 'border-border',
        isList && 'flex h-32'
      )}
    >
      {/* Selection indicator */}
      {isSelected && (
        <SelectedBadge />
      )}

      {/* Favourite button (only when completed and not selected) */}
      {!isSelected && image.status === 'completed' && (
        <Button
          variant='ghost'
          size='icon'
          className={cn(
            'absolute top-2 right-2 z-10 size-8 backdrop-blur-sm transition-opacity group-hover:opacity-100',
            image.isFavorited ? 'bg-black/40 opacity-100' : 'bg-black/20 opacity-0 hover:bg-black/40'
          )}
          onClick={(e) => { e.stopPropagation(); onToggleFavorite?.(image.id) }}
        >
          <Heart className={cn('size-4', image.isFavorited ? 'fill-rose-400 text-rose-400' : 'text-white')} />
        </Button>
      )}

      {/* Image / placeholder */}
      <div
        className={cn(
          'relative shrink-0 bg-gradient-to-br',
          gradient,
          isList ? 'w-48' : isLarge ? 'aspect-[4/3]' : 'aspect-square'
        )}
      >
        {image.status === 'completed' && image.storageUrl && (
          <img
            src={image.storageUrl}
            alt={image.prompt}
            className='absolute inset-0 size-full object-cover'
          />
        )}
        {isGenerating && (
          <div className='absolute inset-0 flex items-center justify-center'>
            <div className='flex flex-col items-center gap-2'>
              <Loader2 className='size-8 animate-spin text-foreground/50' />
              <p className='text-xs text-foreground/50'>Generating…</p>
            </div>
          </div>
        )}
        {isFailed && (
          <div className='absolute inset-0 flex items-center justify-center'>
            <div className='flex flex-col items-center gap-2'>
              <ImageOff className='size-8 text-destructive/50' />
              <p className='text-xs text-destructive'>Failed</p>
            </div>
          </div>
        )}
      </div>

      {/* Hover action overlay */}
      {image.status === 'completed' && (
        <div
          className={cn(
            'absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100',
            isList && 'right-auto w-48'
          )}
        >
          <Button size='icon' variant='secondary' className='size-9'
            onClick={(e) => { e.stopPropagation(); downloadImage(image.storageUrl, image.id) }}>
            <Download className='size-4' />
          </Button>
          <Button size='icon' variant='secondary' className='size-9'
            onClick={(e) => { e.stopPropagation(); void copyImageToClipboard(image.storageUrl) }}>
            <Copy className='size-4' />
          </Button>
          <CardActionsMenu
            image={image}
            onToggleFavorite={onToggleFavorite}
            onDelete={onDelete}
            onAddToLibrary={onAddToLibrary ? () => setShowAddDialog(true) : undefined}
          />
        </div>
      )}

      {onAddToLibrary && (
        <AddToLibraryDialog
          open={showAddDialog}
          onOpenChange={setShowAddDialog}
          prompt={image.prompt}
          storageKey={image.storageKey}
          onConfirm={(params) => onAddToLibrary(image.id, params)}
        />
      )}

      {/* Info */}
      <div className='flex flex-col justify-center overflow-hidden p-3'>
        <p className={cn('text-xs font-medium text-foreground', isList ? 'line-clamp-2' : isLarge ? 'line-clamp-3' : 'line-clamp-2')}>
          {image.prompt}
        </p>
        <p className='mt-1 text-[10px] tracking-tight text-muted-foreground uppercase'>
          {format(new Date(image.createdAt), 'MMM d, h:mm a')}
        </p>
      </div>
    </div>
  )
}

function SelectedBadge() {
  return (
    <div className='absolute top-2 right-2 z-20 flex size-6 items-center justify-center rounded-full bg-primary shadow-sm'>
      <svg className='size-4 text-primary-foreground' viewBox='0 0 16 16' fill='currentColor'>
        <path d='M6.5 11.5L3 8l1-1 2.5 2.5 5-5 1 1z' />
      </svg>
    </div>
  )
}

function CardActionsMenu({
  image,
  onToggleFavorite,
  onDelete,
  onAddToLibrary,
}: {
  image: GeneratedImage
  onToggleFavorite?: (id: string) => void
  onDelete?: (id: string) => void
  onAddToLibrary?: () => void
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
        <Button size='icon' variant='secondary' className='size-9'>
          <MoreHorizontal className='size-4' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        {onAddToLibrary && (
          <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onAddToLibrary() }}>
            <Library className='mr-2 size-4' />
            Add to Library
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onToggleFavorite?.(image.id) }}>
          <Star className='mr-2 size-4' />
          {image.isFavorited ? 'Remove favourite' : 'Add to favourites'}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className='text-destructive'
          onClick={(e) => { e.stopPropagation(); onDelete?.(image.id) }}
        >
          <Trash2 className='mr-2 size-4' />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
