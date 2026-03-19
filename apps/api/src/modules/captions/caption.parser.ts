import { type CaptionSuggestion } from '../../interfaces/caption.interfaces.js'
import { captionSuggestionSchema } from './caption.types.js'

const fallbackStyles = ['short', 'descriptive', 'hashtags'] as const

export function parseCaptionSuggestions(raw: string): CaptionSuggestion[] {
  const normalized = sanitizeRawText(raw)
  const parsed = JSON.parse(normalized) as unknown

  if (!Array.isArray(parsed)) {
    throw new Error('Model output is not a JSON array')
  }

  const suggestions = parsed
    .map((item) => captionSuggestionSchema.parse(item))
    .map((item, index) => ({
      style: item.style.trim() || fallbackStyles[index] || `style-${index + 1}`,
      caption: item.caption.trim(),
    }))
    .filter((item) => item.caption.length > 0)

  if (suggestions.length < 3) {
    throw new Error('Model returned fewer than 3 caption suggestions')
  }

  return suggestions.slice(0, 3)
}

function sanitizeRawText(raw: string): string {
  const stripped = raw.replace(/```json|```/gi, '').trim()

  if (stripped.startsWith('[') && stripped.endsWith(']')) {
    return stripped
  }

  const firstBracket = stripped.indexOf('[')
  const lastBracket = stripped.lastIndexOf(']')

  if (firstBracket >= 0 && lastBracket > firstBracket) {
    return stripped.slice(firstBracket, lastBracket + 1)
  }

  return stripped
}
