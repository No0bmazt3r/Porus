import { Router } from 'express'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { YoutubeService } from '../youtube.service.js'
import { profileQuerySchema } from '../youtube.types.js'

export function createYoutubeAnalyticsRouter(service: YoutubeService) {
  const router = Router()

  router.get('/v1/integrations/youtube/profile', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const query = profileQuerySchema.parse({ userId: user.id, ...req.query })
      const profile = await service.getProfile(query.userId, query.youtubeChannelId)
      res.status(200).json(profile)
    } catch (error) {
      next(error)
    }
  })

  return router
}
