import { Lock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { VIDEO_STYLES, type VideoStyle } from '../data/video-styles'

interface StyleCardProps {
  style: VideoStyle
  selected: boolean
  onSelect: (id: string) => void
}

function StyleCard({ style, selected, onSelect }: StyleCardProps) {
  const isLocked = style.comingSoon

  return (
    <button
      type='button'
      disabled={isLocked}
      onClick={() => !isLocked && onSelect(style.id)}
      className='w-full text-left'
    >
      <Card
        className={[
          'relative transition-all duration-200',
          isLocked
            ? 'opacity-60 cursor-not-allowed'
            : 'cursor-pointer hover:border-violet-500/50 hover:shadow-md',
          selected && !isLocked
            ? 'border-violet-500 ring-2 ring-violet-500/30 shadow-md'
            : '',
        ].join(' ')}
      >
        <CardContent className='p-4'>
          {/* Thumbnail placeholder */}
          <div
            className={[
              'mb-3 flex h-24 items-center justify-center rounded-lg text-4xl',
              'bg-gradient-to-br from-muted/80 to-muted/40',
              style.aspectRatio === '9:16' ? 'aspect-[9/16] h-auto w-12 mx-auto' : '',
            ].join(' ')}
          >
            {style.thumbnail}
          </div>

          <div className='flex items-start justify-between gap-2'>
            <div>
              <h3 className='text-sm font-semibold leading-tight'>{style.name}</h3>
              <p className='mt-0.5 text-xs text-muted-foreground line-clamp-2'>{style.description}</p>
            </div>
            {isLocked && <Lock className='mt-0.5 size-3.5 shrink-0 text-muted-foreground' />}
          </div>

          <div className='mt-3 flex items-center gap-2'>
            <Badge variant='secondary' className='text-[10px] py-0 h-4'>
              {style.tag}
            </Badge>
            <span className='text-[10px] text-muted-foreground'>{style.duration}</span>
            <span className='text-[10px] text-muted-foreground ml-auto'>{style.aspectRatio}</span>
          </div>

          {isLocked && (
            <div className='mt-2'>
              <Badge variant='outline' className='text-[10px] py-0 h-4 border-violet-500/30 text-violet-400'>
                Coming soon
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>
    </button>
  )
}

interface VideoStylePickerProps {
  selectedId: string | null
  onSelect: (id: string) => void
}

export function VideoStylePicker({ selectedId, onSelect }: VideoStylePickerProps) {
  return (
    <div>
      <div className='mb-4'>
        <h2 className='text-base font-semibold'>Choose a style</h2>
        <p className='text-xs text-muted-foreground'>Pick the look and feel for your video.</p>
      </div>
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3'>
        {VIDEO_STYLES.map((style) => (
          <StyleCard
            key={style.id}
            style={style}
            selected={selectedId === style.id}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  )
}
