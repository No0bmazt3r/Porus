import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Sparkles, Library, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { useAuthStore } from '@/stores/auth-store'
import { getIntegrationsCatalog } from '@/features/settings/integrations/api/get-integrations-catalog'
import { generateCaptionSuggestions, type CaptionSuggestion } from '@/features/content-library/api/content-library.api'
import { UploadCaptionSuggestions } from '@/features/content-library/components/upload-caption-suggestions'

interface AddToLibraryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  prompt: string
  storageKey: string
  onConfirm: (params: { caption: string; platforms: string[] }) => Promise<void>
}

export function AddToLibraryDialog({
  open,
  onOpenChange,
  prompt,
  storageKey,
  onConfirm,
}: AddToLibraryDialogProps) {
  const { auth } = useAuthStore()
  const userId = auth.user?.userId

  const [caption, setCaption] = useState(prompt)
  const [platforms, setPlatforms] = useState<string[]>([])
  const [suggestions, setSuggestions] = useState<CaptionSuggestion[]>([])
  const [isGeneratingCaption, setIsGeneratingCaption] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const integrationsQuery = useQuery({
    queryKey: ['integrations-catalog', userId],
    queryFn: () => getIntegrationsCatalog(userId!),
    enabled: !!userId && open,
    staleTime: 60_000,
  })

  const connectedPlatforms =
    integrationsQuery.data?.data.filter((item) => item.connected) ?? []

  const togglePlatform = (slug: string) =>
    setPlatforms((prev) =>
      prev.includes(slug) ? prev.filter((p) => p !== slug) : [...prev, slug]
    )

  const handleGenerateCaption = async () => {
    if (!storageKey) return
    setIsGeneratingCaption(true)
    setSuggestions([])
    try {
      const result = await generateCaptionSuggestions({
        objectKey: storageKey,
        mimeType: 'image/png',
        filename: storageKey.split('/').pop() ?? 'generated.png',
      })
      setSuggestions(result.suggestions)
    } catch {
      // silently fail — user can still write their own caption
    } finally {
      setIsGeneratingCaption(false)
    }
  }

  const handlePickSuggestion = (suggestion: CaptionSuggestion) => {
    setCaption(suggestion.caption)
    setSuggestions([])
  }

  const handleConfirm = async () => {
    if (platforms.length === 0) return
    setIsSubmitting(true)
    try {
      await onConfirm({ caption, platforms })
      onOpenChange(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle className='flex items-center gap-2'>
            <Library className='size-4' />
            Add to Content Library
          </DialogTitle>
        </DialogHeader>

        <div className='space-y-4 py-2'>
          {/* Caption */}
          <div className='space-y-1.5'>
            <div className='flex items-center justify-between'>
              <Label htmlFor='atl-caption'>Caption</Label>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                className='h-7 gap-1.5 px-2 text-xs'
                onClick={handleGenerateCaption}
                disabled={isGeneratingCaption || !storageKey}
              >
                {isGeneratingCaption ? (
                  <Loader2 className='size-3 animate-spin' />
                ) : (
                  <Sparkles className='size-3' />
                )}
                {isGeneratingCaption ? 'Generating…' : 'Generate with AI'}
              </Button>
            </div>
            <Textarea
              id='atl-caption'
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder='Write a caption for this post…'
              className='min-h-24 resize-none'
              maxLength={2200}
            />
            <p className='text-right text-[10px] text-muted-foreground'>{caption.length}/2200</p>
            {suggestions.length > 0 && (
              <UploadCaptionSuggestions
                suggestions={suggestions}
                onPickSuggestion={handlePickSuggestion}
              />
            )}
          </div>

          {/* Platforms */}
          <div className='space-y-2'>
            <Label>Platforms</Label>
            {integrationsQuery.isLoading ? (
              <div className='flex items-center gap-2 text-xs text-muted-foreground'>
                <Loader2 className='size-3 animate-spin' />
                Loading connected channels…
              </div>
            ) : connectedPlatforms.length === 0 ? (
              <p className='text-xs text-muted-foreground'>
                No connected channels found. Connect a platform in{' '}
                <span className='font-medium'>Settings → Integrations</span>.
              </p>
            ) : (
              <div className='flex flex-wrap gap-3'>
                {connectedPlatforms.map((p) => (
                  <label key={p.slug} className='flex cursor-pointer items-center gap-2 text-sm'>
                    <Checkbox
                      checked={platforms.includes(p.slug)}
                      onCheckedChange={() => togglePlatform(p.slug)}
                    />
                    {p.name}
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={platforms.length === 0 || isSubmitting}
            className='gap-2'
          >
            <Library className='size-3.5' />
            {isSubmitting ? 'Adding…' : 'Add to Library'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
