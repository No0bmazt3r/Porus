import { Badge } from '@/components/ui/badge'
import { type CaptionSuggestion } from '../api/content-library.api'

type UploadCaptionSuggestionsProps = {
  suggestions: CaptionSuggestion[]
  onPickSuggestion: (suggestion: CaptionSuggestion) => void
}

export function UploadCaptionSuggestions({
  suggestions,
  onPickSuggestion,
}: UploadCaptionSuggestionsProps) {
  if (suggestions.length === 0) {
    return null
  }

  return (
    <div className='space-y-2 rounded-md border p-2'>
      <p className='text-xs font-medium text-muted-foreground'>Pick a suggestion</p>
      <div className='space-y-2'>
        {suggestions.map((suggestion, index) => (
          <button
            key={`${suggestion.style}-${index}`}
            type='button'
            className='w-full rounded-md border bg-background p-2 text-left transition-colors hover:bg-muted/40'
            onClick={() => onPickSuggestion(suggestion)}
          >
            <Badge variant='outline' className='mb-1 text-[10px] uppercase'>
              {suggestion.style}
            </Badge>
            <p className='text-sm leading-snug'>{suggestion.caption}</p>
          </button>
        ))}
      </div>
    </div>
  )
}
