import { Router } from 'express'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { RedditService } from '../reddit.service.js'
import { profileQuerySchema } from '../reddit.types.js'

export function createRedditAnalyticsRouter(service: RedditService) {
  const router = Router()

  // GET /v1/integrations/reddit/profile
  router.get('/v1/integrations/reddit/profile', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const query = profileQuerySchema.parse({ userId: user.id, ...req.query })
      const profile = await service.getProfile(query.userId, query.redditUsername)
      res.status(200).json(profile)
    } catch (error) {
      next(error)
    }
  })

  return router
}
