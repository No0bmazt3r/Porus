import { useEffect, useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

type UploadZoneProps = {
  onUpload: (files: File[]) => void | Promise<void>
  isUploading: boolean
  onRegisterOpenPicker?: (openPicker: () => void) => void
}

export function UploadZone({
  onUpload,
  isUploading,
  onRegisterOpenPicker,
}: UploadZoneProps) {
  const [dragging, setDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    onRegisterOpenPicker?.(() => fileInputRef.current?.click())
  }, [onRegisterOpenPicker])

  const uploadFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    await onUpload(Array.from(fileList))
  }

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
        void uploadFiles(e.dataTransfer.files)
      }}
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors',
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
        Supports multiple images per upload (JPG, PNG, GIF, WEBP) · MP4 for Pro users
      </p>
      <div className='mt-4 flex items-center gap-3'>
        <input
          ref={fileInputRef}
          type='file'
          multiple
          className='hidden'
          accept='image/jpeg,image/png,image/gif,image/webp,video/mp4,video/quicktime'
          onChange={(event) => {
            void uploadFiles(event.target.files)
            event.currentTarget.value = ''
          }}
        />
        <Button
          size='sm'
          disabled={isUploading}
          data-upload-browse-button='true'
          onClick={() => fileInputRef.current?.click()}
        >
          {isUploading ? 'Uploading...' : 'Browse Files'}
        </Button>
        <span className='text-xs text-muted-foreground'>or drag many files at once</span>
      </div>
    </div>
  )
}
