import { Router } from 'express'
import { z } from 'zod'
import { getAuthUser } from '../../middleware/auth.middleware.js'
import { asyncHandler } from '../../middleware/async-handler.js'
import { authRateLimiter } from '../../shared/security/rate-limit.middleware.js'
import { MediaService } from './media.service.js'

const presignSchema = z.object({
  filename: z.string().min(1),
  mimeType: z.string().min(1),
  size: z.number().int().positive(),
})

export function createMediaRouter(service: MediaService): Router {
  const router = Router()

  router.get('/', asyncHandler(async (_req, res) => {
    const user = getAuthUser(res)
    const assets = await service.listAssets(user.id)
    res.status(200).json({ data: assets })
  }))

  router.post('/presign', authRateLimiter, asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const payload = presignSchema.parse(req.body)
    const result = await service.getPresignedUpload(
      user.id,
      user.plan,
      payload.filename,
      payload.mimeType,
      payload.size
    )

    res.status(200).json(result)
  }))

  router.patch('/:id/confirm', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const asset = await service.confirmUpload(req.params.id, user.id)
    res.status(200).json({ data: asset })
  }))

  router.delete('/:id', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    await service.deleteAsset(req.params.id, user.id)
    res.status(204).send()
  }))

  return router
}
