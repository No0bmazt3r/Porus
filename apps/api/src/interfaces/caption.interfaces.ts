export type CaptionSuggestion = {
  style: string
  caption: string
}

export type CaptionGenerationInput = {
  data: Buffer
  mimeType: string
  displayName: string
}

export interface ICaptionModelClient {
  generateCaptions(input: CaptionGenerationInput): Promise<CaptionSuggestion[]>
}
