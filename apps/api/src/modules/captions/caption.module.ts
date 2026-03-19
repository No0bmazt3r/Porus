import type { IMediaRepository, IMinioClient } from '../../interfaces/media.interfaces.js'
import { Router } from 'express'
import { env } from '../../shared/env.js'
import { createCaptionRouter } from './caption.controller.js'
import { GeminiCaptionClient } from './gemini-caption.client.js'
import { createCaptionService } from './caption.service.js'

function getUsableGeminiApiKey(rawKey: string | undefined): string | null {
  if (!rawKey) {
    return null
  }

  const key = rawKey.trim()
  if (key.length < 20) {
    return null
  }

  // Prevent common placeholder values from being treated as configured.
  if (/^your_/i.test(key) || /google_ai_studio_api_key/i.test(key)) {
    return null
  }

  return key
}

export function createCaptionModuleRouter(deps: {
  mediaRepository: IMediaRepository
  minioClient: IMinioClient
}) {
  const geminiApiKey = getUsableGeminiApiKey(env.GEMINI_API_KEY)

  if (!geminiApiKey) {
    console.warn('[captions] disabled: GEMINI_API_KEY is missing or invalid')

    const router = Router()
    router.get('/health', (_req, res) => {
      res.status(200).json({
        configured: false,
        provider: 'gemini',
        model: env.GEMINI_MODEL,
        status: 'disabled',
        message: 'Caption generation is not configured. Set GEMINI_API_KEY in API environment.',
      })
    })

    router.post('/generate', (_req, res) => {
      res.status(503).json({
        error: 'Service Unavailable',
        message: 'Caption generation is not configured. Set GEMINI_API_KEY in API environment.',
      })
    })
    return router
  }

  console.info(`[captions] enabled: model=${env.GEMINI_MODEL}`)

  const modelClient = new GeminiCaptionClient(geminiApiKey, env.GEMINI_MODEL)

  const service = createCaptionService({
    mediaRepository: deps.mediaRepository,
    minioClient: deps.minioClient,
    modelClient,
  })

  const router = createCaptionRouter(service)

  router.get('/health', (_req, res) => {
    res.status(200).json({
      configured: true,
      provider: 'gemini',
      model: env.GEMINI_MODEL,
      status: 'enabled',
    })
  })

  return router
}
