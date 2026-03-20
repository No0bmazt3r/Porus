import { Sparkles } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { type CaptionSuggestion } from '../api/content-library.api'
import { type PlatformName } from '../types'
import { UploadCaptionSuggestions } from './upload-caption-suggestions'
import { useUploadMetadataForm } from '../hooks/use-upload-metadata-form'

type UploadMetadataDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  pendingFileCount: number
  defaultTitle: string
  defaultCaption: string
  onConfirm: (payload: {
    title: string
    caption: string
    platforms: PlatformName[]
  }) => Promise<void>
  onGenerateCaption: (file: File) => Promise<CaptionSuggestion[]>
  captionSourceFile: File | null
  platformOptions: PlatformName[]
  isSubmitting: boolean
  isGeneratingCaption: boolean
}

export function UploadMetadataDialog({
  open,
  onOpenChange,
  pendingFileCount,
  defaultTitle,
  defaultCaption,
  onConfirm,
  onGenerateCaption,
  captionSourceFile,
  platformOptions,
  isSubmitting,
  isGeneratingCaption,
}: UploadMetadataDialogProps) {
  const {
    title,
    caption,
    captionError,
    isAiCaptionSelected,
    suggestions,
    selectedPlatforms,
    canSubmit,
    setTitle,
    setManualCaption,
    togglePlatform,
    handleGenerateCaption,
    handlePickSuggestion,
    handleConfirm,
  } = useUploadMetadataForm({
    defaultTitle,
    defaultCaption,
    platformOptions,
    captionSourceFile,
    onConfirm,
    onGenerateCaption,
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-lg'>
        <DialogHeader>
          <DialogTitle>Post Metadata</DialogTitle>
          <p className='text-sm text-muted-foreground'>
            {pendingFileCount > 1
              ? `${pendingFileCount} files will be uploaded as a single carousel post.`
              : '1 file will be uploaded as a library item.'}
          </p>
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
            <div className='flex items-center gap-2'>
              <Label htmlFor='upload-caption'>Caption</Label>
              {isAiCaptionSelected ? (
                <Badge variant='secondary' className='text-[10px] uppercase'>
                  AI generated
                </Badge>
              ) : null}
            </div>
            <Textarea
              id='upload-caption'
              rows={4}
              value={caption}
              onChange={(event) => setManualCaption(event.target.value)}
              placeholder='Write your caption'
            />

            <Button
              type='button'
              variant='outline'
              className='gap-2'
              onClick={() => void handleGenerateCaption()}
              disabled={!captionSourceFile || isSubmitting || isGeneratingCaption}
            >
              <Sparkles className='size-4' />
              {isGeneratingCaption ? 'Generating...' : 'Generate caption with AI'}
            </Button>

            {captionError ? (
              <p className='text-xs text-destructive'>{captionError}</p>
            ) : null}

            <UploadCaptionSuggestions
              suggestions={suggestions}
              onPickSuggestion={handlePickSuggestion}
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
