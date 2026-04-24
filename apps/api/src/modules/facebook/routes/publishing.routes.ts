import { Router } from 'express'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { FacebookService } from '../facebook.service.js'
import { postImageSchema, postTextSchema } from '../facebook.types.js'

export function createFacebookPublishingRouter(service: FacebookService) {
  const router = Router()

  router.post('/v1/integrations/facebook/posts/text', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const body = postTextSchema.parse({ ...req.body, userId: user.id })
      const result = await service.postText(body)
      res.status(201).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.post('/v1/integrations/facebook/posts/image', requireAuth, async (req, res, next) => {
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
