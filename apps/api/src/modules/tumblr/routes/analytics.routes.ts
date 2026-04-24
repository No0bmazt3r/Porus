import { Router } from 'express'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { TumblrService } from '../tumblr.service.js'
import { profileQuerySchema } from '../tumblr.types.js'

export function createTumblrAnalyticsRouter(service: TumblrService) {
  const router = Router()

  router.get('/v1/integrations/tumblr/profile', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const query = profileQuerySchema.parse({ userId: user.id, ...req.query })
      const profile = await service.getProfile(query.userId, query.tumblrUserName)
      res.status(200).json(profile)
    } catch (error) {
      next(error)
    }
  })

  return router
}
