import { Router } from 'express'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { PinterestService } from '../pinterest.service.js'
import { postImageSchema } from '../pinterest.types.js'

export function createPinterestPublishingRouter(service: PinterestService) {
  const router = Router()

  router.post('/v1/integrations/pinterest/posts/image', requireAuth, async (req, res, next) => {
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
