import { Router } from 'express'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { YoutubeService } from '../youtube.service.js'
import { postVideoSchema } from '../youtube.types.js'

export function createYoutubePublishingRouter(service: YoutubeService) {
  const router = Router()

  router.post('/v1/integrations/youtube/posts/video', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const body = postVideoSchema.parse({ ...req.body, userId: user.id })
      const result = await service.postVideo(body)
      res.status(201).json(result)
    } catch (error) {
      next(error)
    }
  })

  return router
}
