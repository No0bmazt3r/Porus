import { describe, expect, it } from 'vitest'
import { parseCaptionSuggestions } from './caption.parser.js'

describe('parseCaptionSuggestions', () => {
  it('parses valid JSON with markdown fences', () => {
    const raw = `\n\`\`\`json\n[\n  {\"style\":\"short\",\"caption\":\"One\"},\n  {\"style\":\"descriptive\",\"caption\":\"Two\"},\n  {\"style\":\"hashtags\",\"caption\":\"Three\"}\n]\n\`\`\``

    const suggestions = parseCaptionSuggestions(raw)

    expect(suggestions).toHaveLength(3)
    expect(suggestions[0]).toEqual({ style: 'short', caption: 'One' })
  })

  it('throws when model returns less than 3 items', () => {
    const raw = JSON.stringify([{ style: 'short', caption: 'Only one' }])

    expect(() => parseCaptionSuggestions(raw)).toThrow(
      'Model returned fewer than 3 caption suggestions'
    )
  })
})
