import type { IMediaRepository, IMinioClient } from '../../interfaces/media.interfaces.js'
import { Router } from 'express'
import { env } from '../../shared/env.js'
import { createCaptionRouter } from './caption.controller.js'
import { GeminiCaptionClient } from './gemini-caption.client.js'
import { createCaptionService } from './caption.service.js'

export function createCaptionModuleRouter(deps: {
  mediaRepository: IMediaRepository
  minioClient: IMinioClient
}) {
  if (!env.GEMINI_API_KEY) {
    console.warn('[captions] disabled: GEMINI_API_KEY is not configured')

    const router = Router()
    router.post('/generate', (_req, res) => {
      res.status(503).json({
        error: 'Service Unavailable',
        message: 'Caption generation is not configured. Set GEMINI_API_KEY in API environment.',
      })
    })
    return router
  }

  console.info(`[captions] enabled: model=${env.GEMINI_MODEL}`)

  const modelClient = new GeminiCaptionClient(env.GEMINI_API_KEY, env.GEMINI_MODEL)

  const service = createCaptionService({
    mediaRepository: deps.mediaRepository,
    minioClient: deps.minioClient,
    modelClient,
  })

  return createCaptionRouter(service)
}
