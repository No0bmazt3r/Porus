import { useMemo, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { type PlatformName } from '../types'

type UploadMetadataDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultTitle: string
  defaultCaption: string
  onConfirm: (payload: {
    title: string
    caption: string
    platforms: PlatformName[]
  }) => Promise<void>
  platformOptions: PlatformName[]
  isSubmitting: boolean
}

export function UploadMetadataDialog({
  open,
  onOpenChange,
  defaultTitle,
  defaultCaption,
  onConfirm,
  platformOptions,
  isSubmitting,
}: UploadMetadataDialogProps) {
  const [title, setTitle] = useState(defaultTitle)
  const [caption, setCaption] = useState(defaultCaption)
  const [selectedPlatforms, setSelectedPlatforms] = useState<PlatformName[]>(
    platformOptions.length > 0 ? [platformOptions[0]] : []
  )

  const canSubmit = useMemo(
    () => title.trim().length > 0 && selectedPlatforms.length > 0,
    [selectedPlatforms.length, title]
  )

  const togglePlatform = (platform: PlatformName, checked: boolean) => {
    setSelectedPlatforms((prev) => {
      if (checked) {
        if (prev.includes(platform)) return prev
        return [...prev, platform]
      }

      return prev.filter((item) => item !== platform)
    })
  }

  const handleConfirm = async () => {
    if (!canSubmit) return

    await onConfirm({
      title: title.trim(),
      caption: caption.trim(),
      platforms: selectedPlatforms,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-lg'>
        <DialogHeader>
          <DialogTitle>Post Metadata</DialogTitle>
        </DialogHeader>

        <div className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='upload-title'>Title</Label>
            <Input
              id='upload-title'
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder='Give your content a title'
            />
          </div>

          <div className='space-y-2'>
            <Label>Providers</Label>
            <div className='grid grid-cols-2 gap-2'>
              {platformOptions.map((platform) => (
                <label
                  key={platform}
                  className='flex items-center gap-2 rounded-md border px-3 py-2 text-sm'
                >
                  <Checkbox
                    checked={selectedPlatforms.includes(platform)}
                    onCheckedChange={(value) => togglePlatform(platform, value === true)}
                  />
                  {platform}
                </label>
              ))}
            </div>
            {platformOptions.length === 0 ? (
              <p className='text-xs text-muted-foreground'>
                No connected channels found. Connect an app in Integrations first.
              </p>
            ) : null}
          </div>

          <div className='space-y-2'>
            <Label htmlFor='upload-caption'>Caption</Label>
            <Textarea
              id='upload-caption'
              rows={4}
              value={caption}
              onChange={(event) => setCaption(event.target.value)}
              placeholder='Write your caption'
            />
          </div>
        </div>

        <div className='mt-4 flex gap-3'>
          <Button
            variant='outline'
            className='flex-1'
            disabled={isSubmitting}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            className='flex-1'
            disabled={isSubmitting || !canSubmit}
            onClick={() => void handleConfirm()}
          >
            {isSubmitting ? 'Uploading...' : 'Upload'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
