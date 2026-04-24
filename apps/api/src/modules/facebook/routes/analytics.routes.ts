import { Router } from 'express'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { FacebookService } from '../facebook.service.js'
import { profileQuerySchema } from '../facebook.types.js'

export function createFacebookAnalyticsRouter(service: FacebookService) {
  const router = Router()

  router.get('/v1/integrations/facebook/profile', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const query = profileQuerySchema.parse({ userId: user.id, ...req.query })
      const profile = await service.getProfile(query.userId, query.pageId)
      res.status(200).json(profile)
    } catch (error) {
      next(error)
    }
  })

  return router
}
