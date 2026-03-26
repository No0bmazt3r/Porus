import { Play, Volume2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { VIDEO_STYLES } from '../data/video-styles'

interface VideoPreviewPlayerProps {
  selectedStyleId: string | null
}

export function VideoPreviewPlayer({ selectedStyleId }: VideoPreviewPlayerProps) {
  const style = VIDEO_STYLES.find((s) => s.id === selectedStyleId) ?? null

  if (!style) {
    return (
      <Card className='border-dashed'>
        <CardContent className='flex h-48 flex-col items-center justify-center text-center p-6'>
          <Play className='mb-2 size-8 text-muted-foreground/40' />
          <p className='text-sm font-medium text-muted-foreground'>No style selected</p>
          <p className='mt-1 text-xs text-muted-foreground/60'>
            Pick a style above to see a preview.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className='p-4'>
        <div className='mb-3 flex items-center justify-between'>
          <h3 className='text-sm font-semibold'>{style.name} — Preview</h3>
          <span className='text-xs text-muted-foreground'>{style.aspectRatio} · {style.duration}</span>
        </div>

        {/* Placeholder video frame */}
        <div
          className={[
            'relative flex items-center justify-center rounded-lg bg-gradient-to-br from-violet-500/10 to-purple-500/10 border border-violet-500/20',
            style.aspectRatio === '9:16' ? 'mx-auto w-36 aspect-[9/16]' : 'aspect-video w-full',
          ].join(' ')}
        >
          <div className='absolute inset-0 flex flex-col items-center justify-center gap-2'>
            <div className='flex size-12 items-center justify-center rounded-full bg-background/80 shadow-md'>
              <span className='text-2xl'>{style.thumbnail}</span>
            </div>
            <div className='flex size-8 items-center justify-center rounded-full bg-violet-500/80 shadow'>
              <Play className='size-4 fill-white text-white' />
            </div>
          </div>

          {/* Fake playback bar */}
          <div className='absolute bottom-0 left-0 right-0 rounded-b-lg bg-background/60 backdrop-blur-sm px-3 py-2'>
            <div className='mb-1 h-1 w-full rounded-full bg-muted'>
              <div className='h-1 w-1/3 rounded-full bg-violet-500' />
            </div>
            <div className='flex items-center justify-between text-[10px] text-muted-foreground'>
              <span>0:02</span>
              <Volume2 className='size-3' />
              <span>0:07</span>
            </div>
          </div>
        </div>

        <p className='mt-3 text-xs text-muted-foreground text-center'>
          Sample preview — actual output generated at launch.
        </p>
      </CardContent>
    </Card>
  )
}
