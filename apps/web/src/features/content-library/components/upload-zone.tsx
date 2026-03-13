import { useState } from 'react'
import { Upload } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

export function UploadZone() {
  const [dragging, setDragging] = useState(false)

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragging(false)
      }}
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all',
        dragging
          ? 'border-primary bg-primary/5'
          : 'border-border bg-card hover:border-primary/50 hover:bg-accent/30'
      )}
    >
      <div
        className={cn(
          'mb-3 flex size-14 items-center justify-center rounded-2xl transition-colors',
          dragging
            ? 'bg-primary/10 text-primary'
            : 'bg-muted text-muted-foreground'
        )}
      >
        <Upload className='size-6' />
      </div>
      <p className='text-sm font-semibold'>Drag & drop files here</p>
      <p className='mt-1 text-xs text-muted-foreground'>
        Supports JPG, PNG, GIF · MP4 for Pro users
      </p>
      <div className='mt-4 flex items-center gap-3'>
        <Button size='sm'>Browse Files</Button>
        <span className='text-xs text-muted-foreground'>or paste a URL</span>
      </div>
    </div>
  )
}
