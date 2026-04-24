import { Router } from 'express'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { TumblrService } from '../tumblr.service.js'
import { postTextSchema, postImageSchema } from '../tumblr.types.js'

export function createTumblrPublishingRouter(service: TumblrService) {
  const router = Router()

  router.post('/v1/integrations/tumblr/posts/text', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const body = postTextSchema.parse({ ...req.body, userId: user.id })
      const result = await service.postText(body)
      res.status(201).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.post('/v1/integrations/tumblr/posts/image', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const body = postImageSchema.parse({ ...req.body, userId: user.id })
      const result = await service.postImage(body)
      res.status(201).json(result)
    } catch (error) {
      next(error)
    }
  })

  return router
}
