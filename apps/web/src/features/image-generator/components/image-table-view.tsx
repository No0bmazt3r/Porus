import { useState } from 'react'
import { format } from 'date-fns'
import { Download, Trash2, MoreHorizontal, Star, Library } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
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

interface ImageTableViewProps {
  images: GeneratedImage[]
  selected: string[]
  onToggleSelect: (id: string) => void
  onToggleFavorite?: (id: string) => void
  onDelete?: (id: string) => void
  onAddToLibrary?: (imageId: string, params: { caption: string; platforms: string[] }) => Promise<void>
}

export function ImageTableView({
  images,
  selected,
  onToggleSelect,
  onToggleFavorite,
  onDelete,
  onAddToLibrary,
}: ImageTableViewProps) {
  return (
    <div className='overflow-hidden rounded-xl border bg-card'>
      <div className='grid grid-cols-12 gap-4 border-b bg-muted/50 px-4 py-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
        <div className='col-span-1'>Preview</div>
        <div className='col-span-6'>Prompt</div>
        <div className='col-span-2'>Model</div>
        <div className='col-span-1'>Status</div>
        <div className='col-span-2 text-right'>Actions</div>
      </div>
      <div className='divide-y'>
        {images.map((image) => (
          <TableRow
            key={image.id}
            image={image}
            isSelected={selected.includes(image.id)}
            onToggle={() => onToggleSelect(image.id)}
            onToggleFavorite={onToggleFavorite}
            onDelete={onDelete}
            onAddToLibrary={onAddToLibrary}
          />
        ))}
      </div>
    </div>
  )
}

function TableRow({
  image,
  isSelected,
  onToggle,
  onToggleFavorite,
  onDelete,
  onAddToLibrary,
}: {
  image: GeneratedImage
  isSelected: boolean
  onToggle: () => void
  onToggleFavorite?: (id: string) => void
  onDelete?: (id: string) => void
  onAddToLibrary?: (imageId: string, params: { caption: string; platforms: string[] }) => Promise<void>
}) {
  const [showAddDialog, setShowAddDialog] = useState(false)
  const gradient = pickGradient(parseInt(image.id.replace(/\D/g, '').slice(-6) || '0', 10))

  return (
    <>
    {onAddToLibrary && (
      <AddToLibraryDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        prompt={image.prompt}
        storageKey={image.storageKey}
        onConfirm={(params) => onAddToLibrary(image.id, params)}
      />
    )}
    <div
      onClick={onToggle}
      className={cn(
        'grid cursor-pointer grid-cols-12 items-center gap-4 px-4 py-3 transition-colors',
        isSelected ? 'bg-accent/50' : 'hover:bg-muted/30'
      )}
    >
      {/* Thumbnail */}
      <div className='col-span-1'>
        <div className={cn('relative size-10 overflow-hidden rounded-md bg-gradient-to-br', gradient)}>
          {image.status === 'completed' && image.storageUrl && (
            <img src={image.storageUrl} alt={image.prompt} className='absolute inset-0 size-full object-cover' />
          )}
        </div>
      </div>

      {/* Prompt + date */}
      <div className='col-span-6'>
        <p className='line-clamp-1 text-sm font-medium'>{image.prompt}</p>
        <p className='mt-0.5 text-[10px] text-muted-foreground'>
          {format(new Date(image.createdAt), 'MMM d, h:mm a')}
        </p>
      </div>

      {/* Model */}
      <div className='col-span-2 truncate text-xs text-muted-foreground'>
        {image.model.split('/').pop()}
      </div>

      {/* Status badge */}
      <div className='col-span-1'>
        <Badge
          variant='outline'
          className={cn(
            'h-5 text-[10px]',
            image.status === 'completed' && 'border-emerald-200 bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400',
            image.status === 'generating' && 'border-amber-200 bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400',
            image.status === 'failed' && 'border-red-200 bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400'
          )}
        >
          {image.status}
        </Badge>
      </div>

      {/* Actions */}
      <div className='col-span-2 flex items-center justify-end gap-1'>
        {image.status === 'completed' && (
          <>
            <Button
              variant='ghost'
              size='icon'
              className='size-8'
              onClick={(e) => {
                e.stopPropagation()
                const a = document.createElement('a')
                a.href = image.storageUrl
                a.download = `${image.id}.png`
                a.click()
              }}
            >
              <Download className='size-4' />
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button variant='ghost' size='icon' className='size-8'>
                  <MoreHorizontal className='size-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                {onAddToLibrary && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setShowAddDialog(true) }}>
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
          </>
        )}
      </div>
    </div>
    </>
  )
}
