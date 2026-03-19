import { Router } from 'express'
import { getAuthUser } from '../../middleware/auth.middleware.js'
import { asyncHandler } from '../../middleware/async-handler.js'
import { captionRateLimiter } from '../../shared/security/rate-limit.middleware.js'
import { CaptionService } from './caption.service.js'
import { generateCaptionRequestSchema, generateCaptionResponseSchema } from './caption.types.js'

export function createCaptionRouter(service: CaptionService): Router {
  const router = Router()

  router.post('/generate', captionRateLimiter, asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const payload = generateCaptionRequestSchema.parse(req.body)

    const suggestions = await service.generateSuggestions(user.id, payload)
    const response = generateCaptionResponseSchema.parse({ suggestions })

    res.status(200).json(response)
  }))

  return router
}
