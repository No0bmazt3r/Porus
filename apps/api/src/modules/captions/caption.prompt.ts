export function buildCaptionPrompt() {
  return [
    'Analyze this media and generate exactly 3 Instagram caption suggestions.',
    'Return ONLY a JSON array. Do not include markdown or extra text.',
    'JSON format:',
    '[',
    '  { "style": "short", "caption": "Punchy caption under 12 words." },',
    '  { "style": "descriptive", "caption": "Descriptive caption in 1-3 sentences." },',
    '  { "style": "hashtags", "caption": "Caption with 5-8 relevant hashtags at the end." }',
    ']',
  ].join('\n')
}
