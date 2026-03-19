import { GoogleGenerativeAI } from '@google/generative-ai'
import { FileState, GoogleAIFileManager } from '@google/generative-ai/server'
import { setTimeout as sleep } from 'node:timers/promises'
import type {
  CaptionGenerationInput,
  CaptionSuggestion,
  ICaptionModelClient,
} from '../../interfaces/caption.interfaces.js'
import { buildCaptionPrompt } from './caption.prompt.js'
import { parseCaptionSuggestions } from './caption.parser.js'

export class GeminiCaptionClient implements ICaptionModelClient {
  private readonly genAi: GoogleGenerativeAI
  private readonly fileManager: GoogleAIFileManager

  constructor(
    apiKey: string,
    private readonly modelName: string
  ) {
    this.genAi = new GoogleGenerativeAI(apiKey)
    this.fileManager = new GoogleAIFileManager(apiKey)
  }

  async generateCaptions(input: CaptionGenerationInput): Promise<CaptionSuggestion[]> {
    const model = this.genAi.getGenerativeModel({ model: this.modelName })
    const prompt = buildCaptionPrompt()

    if (input.mimeType.startsWith('video/')) {
      const uploaded = await this.fileManager.uploadFile(input.data, {
        mimeType: input.mimeType,
        displayName: input.displayName,
      })

      let fileUri = uploaded.file.uri
      let fileMimeType = uploaded.file.mimeType

      try {
        const readyFile = await this.waitForProcessedVideo(uploaded.file.name)
        fileUri = readyFile.uri
        fileMimeType = readyFile.mimeType

        const result = await model.generateContent([
          { fileData: { mimeType: fileMimeType, fileUri } },
          { text: prompt },
        ])

        return parseCaptionSuggestions(result.response.text())
      } finally {
        void this.fileManager.deleteFile(uploaded.file.name).catch(() => undefined)
      }
    }

    const result = await model.generateContent([
      {
        inlineData: {
          data: input.data.toString('base64'),
          mimeType: input.mimeType,
        },
      },
      { text: prompt },
    ])

    return parseCaptionSuggestions(result.response.text())
  }

  private async waitForProcessedVideo(fileId: string) {
    const maxAttempts = 20

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      const file = await this.fileManager.getFile(fileId)

      if (file.state === FileState.ACTIVE) {
        return file
      }

      if (file.state === FileState.FAILED) {
        throw new Error(file.error?.message ?? 'Gemini could not process the uploaded video')
      }

      await sleep(1500)
    }

    throw new Error('Timed out while waiting for Gemini video processing')
  }
}
