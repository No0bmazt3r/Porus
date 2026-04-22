import { Router } from 'express'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { BlueskyService } from '../bluesky.service.js'
import { postTextSchema, postImageSchema } from '../bluesky.types.js'

export function createBlueskyPublishingRouter(service: BlueskyService) {
  const router = Router()

  router.post('/v1/integrations/bluesky/post-text', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const input = postTextSchema.parse({ ...req.body, userId: user.id })
      const result = await service.postText(input)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.post('/v1/integrations/bluesky/post-image', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const input = postImageSchema.parse({ ...req.body, userId: user.id })
      const result = await service.postImage(input)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  return router
}
