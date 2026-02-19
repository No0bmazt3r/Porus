import { format } from 'date-fns'
import {
  Download,
  Copy,
  Trash2,
  MoreHorizontal,
  Loader2,
  ImageOff,
  Star,
  Heart,
  Check,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { type GeneratedImage } from '../data/images-data'

type ImageGridProps = {
  images: GeneratedImage[]
  view?: 'grid' | 'large' | 'list' | 'table'
  selected: number[]
  onToggleSelect: (id: number) => void
}

export function ImageGrid({
  images,
  view = 'grid',
  selected,
  onToggleSelect,
}: ImageGridProps) {
  if (images.length === 0) {
    return (
      <div className='flex h-64 flex-col items-center justify-center rounded-xl border-2 border-dashed text-center'>
        <ImageOff className='mb-3 size-10 text-muted-foreground/50' />
        <p className='text-sm font-medium text-muted-foreground'>
          No images generated yet
        </p>
        <p className='mt-1 text-xs text-muted-foreground/70'>
          Enter a prompt above to create your first image
        </p>
      </div>
    )
  }

  if (view === 'table') {
    return (
      <div className='overflow-hidden rounded-xl border bg-card'>
        <div className='grid grid-cols-12 gap-4 border-b bg-muted/50 px-4 py-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase'>
          <div className='col-span-1'>Preview</div>
          <div className='col-span-7'>Prompt</div>
          <div className='col-span-2'>Created At</div>
          <div className='col-span-1'>Status</div>
          <div className='col-span-1 text-right'>Actions</div>
        </div>
        <div className='divide-y'>
          {images.map((image) => (
            <div
              key={image.id}
              onClick={() => onToggleSelect(image.id)}
              className={cn(
                'grid cursor-pointer grid-cols-12 items-center gap-4 px-4 py-3 transition-colors',
                selected.includes(image.id)
                  ? 'bg-accent/50'
                  : 'hover:bg-muted/30'
              )}
            >
              <div className='col-span-1'>
                <div
                  className={cn(
                    'relative size-10 rounded-md bg-gradient-to-br',
                    image.gradient
                  )}
                >
                  {selected.includes(image.id) && (
                    <div className='absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-primary'>
                      <Check className='size-2.5 text-primary-foreground' />
                    </div>
                  )}
                </div>
              </div>
              <div className='col-span-7'>
                <p className='line-clamp-1 text-sm font-medium'>
                  {image.prompt}
                </p>
              </div>
              <div className='col-span-2 text-xs text-muted-foreground'>
                {format(image.createdAt, 'MMM d, h:mm a')}
              </div>
              <div className='col-span-1'>
                <Badge
                  variant='outline'
                  className={cn(
                    'h-5 text-[10px]',
                    image.status === 'completed' &&
                      'border-emerald-200 bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400',
                    image.status === 'generating' &&
                      'border-amber-200 bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400',
                    image.status === 'failed' &&
                      'border-red-200 bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400'
                  )}
                >
                  {image.status}
                </Badge>
              </div>
              <div className='col-span-1 text-right'>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    asChild
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Button variant='ghost' size='icon' className='size-8'>
                      <MoreHorizontal className='size-4' />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='end'>
                    <DropdownMenuItem>
                      <Download className='mr-2 size-4' />
                      Download
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Copy className='mr-2 size-4' />
                      Copy
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className='text-destructive'>
                      <Trash2 className='mr-2 size-4' />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
      </div>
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
        />
      ))}
    </div>
  )
}

function Badge({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none',
        className
      )}
    >
      {children}
    </div>
  )
}

function ImageCard({
  image,
  isLarge,
  isList,
  isSelected,
  onToggle,
}: {
  image: GeneratedImage
  isLarge?: boolean
  isList?: boolean
  isSelected?: boolean
  onToggle: () => void
}) {
  const isGenerating = image.status === 'generating'
  const isFailed = image.status === 'failed'

  return (
    <div
      onClick={onToggle}
      className={cn(
        'group relative cursor-pointer overflow-hidden rounded-xl border-2 bg-card transition-all hover:-translate-y-0.5 hover:shadow-lg',
        isSelected ? 'border-primary shadow-md' : 'border-border',
        isList && 'flex h-32'
      )}
    >
      {/* Selection Indicator */}
      {isSelected && (
        <div className='absolute top-2 right-2 z-20 flex size-6 items-center justify-center rounded-full bg-primary shadow-sm'>
          <Check className='size-4 text-primary-foreground' />
        </div>
      )}

      {/* Favorite Button (Hidden when selected for cleaner UI) */}
      {!isSelected && (
        <Button
          variant='ghost'
          size='icon'
          className='absolute top-2 right-2 z-10 size-8 bg-black/20 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100 hover:bg-black/40'
          onClick={(e) => {
            e.stopPropagation()
            // Favorite logic here
          }}
        >
          <Heart className='size-4 text-white' />
        </Button>
      )}

      {/* Image Preview */}
      <div
        className={cn(
          'shrink-0 bg-gradient-to-br',
          image.gradient,
          isList ? 'w-48' : isLarge ? 'aspect-[4/3]' : 'aspect-square'
        )}
      >
        {isGenerating && (
          <div className='flex h-full items-center justify-center'>
            <div className='flex flex-col items-center gap-2'>
              <Loader2 className='size-8 animate-spin text-foreground/50' />
              <p className='text-xs text-foreground/50'>Generating...</p>
            </div>
          </div>
        )}
        {isFailed && (
          <div className='flex h-full items-center justify-center'>
            <div className='flex flex-col items-center gap-2'>
              <ImageOff className='size-8 text-destructive/50' />
              <p className='text-xs text-destructive'>Failed</p>
            </div>
          </div>
        )}
      </div>

      {/* Hover Overlay */}
      <div
        className={cn(
          'absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100',
          isList && 'right-auto w-48'
        )}
      >
        <Button
          size='icon'
          variant='secondary'
          className='size-9'
          onClick={(e) => e.stopPropagation()}
        >
          <Download className='size-4' />
        </Button>
        <Button
          size='icon'
          variant='secondary'
          className='size-9'
          onClick={(e) => e.stopPropagation()}
        >
          <Copy className='size-4' />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button size='icon' variant='secondary' className='size-9'>
              <MoreHorizontal className='size-4' />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            <DropdownMenuItem>
              <Download className='mr-2 size-4' />
              Download HD
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Copy className='mr-2 size-4' />
              Copy to clipboard
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Star className='mr-2 size-4' />
              Add to favorites
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className='text-destructive'>
              <Trash2 className='mr-2 size-4' />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Info */}
      <div className='flex flex-col justify-center overflow-hidden p-3'>
        <p
          className={cn(
            'text-xs font-medium text-foreground',
            isList ? 'line-clamp-2' : isLarge ? 'line-clamp-3' : 'line-clamp-2'
          )}
        >
          {image.prompt}
        </p>
        <p className='mt-1 text-[10px] tracking-tight text-muted-foreground uppercase'>
          {format(image.createdAt, 'MMM d, h:mm a')}
        </p>
      </div>
    </div>
  )
}
