import { Badge } from '@/components/ui/badge'
import { promptSuggestions } from '../data/images-data'

interface PromptSuggestionsProps {
  onSelect: (text: string) => void
}

export function PromptSuggestions({ onSelect }: PromptSuggestionsProps) {
  return (
    <div className='mt-4 border-t pt-4'>
      <p className='mb-2 text-xs font-medium text-muted-foreground'>Try these prompts:</p>
      <div className='flex flex-wrap gap-2'>
        {promptSuggestions.map((s) => (
          <Badge
            key={s.id}
            variant='outline'
            className='cursor-pointer transition-colors hover:bg-primary hover:text-primary-foreground'
            onClick={() => onSelect(s.text)}
          >
            {s.text}
          </Badge>
        ))}
      </div>
    </div>
  )
}
