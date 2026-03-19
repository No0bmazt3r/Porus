import { useMemo, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { type PlatformName } from '../types'
import { type CaptionSuggestion } from '../api/content-library.api'
import { UploadCaptionSuggestions } from './upload-caption-suggestions'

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
  onGenerateCaption: (file: File) => Promise<CaptionSuggestion[]>
  captionSourceFile: File | null
  platformOptions: PlatformName[]
  isSubmitting: boolean
  isGeneratingCaption: boolean
}

export function UploadMetadataDialog({
  open,
  onOpenChange,
  defaultTitle,
  defaultCaption,
  onConfirm,
  onGenerateCaption,
  captionSourceFile,
  platformOptions,
  isSubmitting,
  isGeneratingCaption,
}: UploadMetadataDialogProps) {
  const [title, setTitle] = useState(defaultTitle)
  const [caption, setCaption] = useState(defaultCaption)
  const [captionError, setCaptionError] = useState<string | null>(null)
  const [isAiCaptionSelected, setIsAiCaptionSelected] = useState(false)
  const [suggestions, setSuggestions] = useState<CaptionSuggestion[]>([])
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

  const handleGenerateCaption = async () => {
    if (!captionSourceFile) return
    setCaptionError(null)
    setSuggestions([])

    try {
      const generated = await onGenerateCaption(captionSourceFile)
      setSuggestions(generated)

      if (generated.length === 0) {
        setCaptionError('No caption suggestions were returned.')
      }
    } catch {
      setCaptionError('Could not generate captions. Please try again.')
    }
  }

  const handlePickSuggestion = (suggestion: CaptionSuggestion) => {
    setCaption(suggestion.caption)
    setIsAiCaptionSelected(true)
    setSuggestions([])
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
              onChange={(event) => {
                setCaption(event.target.value)
                setIsAiCaptionSelected(false)
              }}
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
