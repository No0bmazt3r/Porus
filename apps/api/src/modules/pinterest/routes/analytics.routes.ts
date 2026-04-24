import { Router } from 'express'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { PinterestService } from '../pinterest.service.js'
import { profileQuerySchema } from '../pinterest.types.js'

export function createPinterestAnalyticsRouter(service: PinterestService) {
  const router = Router()

  router.get('/v1/integrations/pinterest/profile', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const query = profileQuerySchema.parse({ userId: user.id, ...req.query })
      const profile = await service.getProfile(query.userId, query.pinterestUserId)
      res.status(200).json(profile)
    } catch (error) {
      next(error)
    }
  })

  return router
}
