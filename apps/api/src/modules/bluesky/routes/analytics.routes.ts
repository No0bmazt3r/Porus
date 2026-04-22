import { Router } from 'express'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { z } from 'zod'
import { BlueskyService } from '../bluesky.service.js'

export function createBlueskyAnalyticsRouter(service: BlueskyService) {
  const router = Router()

  router.get('/v1/integrations/bluesky/profile', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const bskyDid = req.query.bskyDid
        ? z.string().min(1).parse(req.query.bskyDid)
        : undefined

      const result = await service.getProfile(user.id, bskyDid)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  return router
}
