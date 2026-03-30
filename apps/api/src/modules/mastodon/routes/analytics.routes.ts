import { Router } from 'express'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { MastodonService } from '../mastodon.service.js'
import { profileQuerySchema } from '../mastodon.types.js'

export function createMastodonAnalyticsRouter(service: MastodonService) {
  const router = Router()

  // GET /v1/integrations/mastodon/profile
  router.get('/v1/integrations/mastodon/profile', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const query = profileQuerySchema.parse({ ...req.query, userId: user.id })
      const profile = await service.getProfile(query.userId, query.mastodonAccountId)
      res.status(200).json(profile)
    } catch (error) {
      next(error)
    }
  })

  return router
}
