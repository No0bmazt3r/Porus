import { Router } from 'express'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { BlueskyService } from '../bluesky.service.js'
import { connectBodySchema } from '../bluesky.types.js'

export function createBlueskyAuthRouter(service: BlueskyService) {
  const router = Router()

  // POST /v1/integrations/bluesky/connect
  // Body: { identifier, appPassword } — no OAuth redirect needed
  router.post('/v1/integrations/bluesky/connect', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const input = connectBodySchema.parse({ ...req.body, userId: user.id })
      const result = await service.connect(input)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  return router
}
