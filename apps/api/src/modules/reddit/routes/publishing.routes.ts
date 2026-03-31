import { Router } from 'express'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { RedditService } from '../reddit.service.js'
import { postTextSchema, postLinkSchema, postImageSchema } from '../reddit.types.js'

export function createRedditPublishingRouter(service: RedditService) {
  const router = Router()

  // POST /v1/integrations/reddit/posts/text
  router.post('/v1/integrations/reddit/posts/text', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const body = postTextSchema.parse({ ...req.body, userId: user.id })
      const result = await service.postText(body)
      res.status(201).json(result)
    } catch (error) {
      next(error)
    }
  })

  // POST /v1/integrations/reddit/posts/link
  router.post('/v1/integrations/reddit/posts/link', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const body = postLinkSchema.parse({ ...req.body, userId: user.id })
      const result = await service.postLink(body)
      res.status(201).json(result)
    } catch (error) {
      next(error)
    }
  })

  // POST /v1/integrations/reddit/posts/image
  router.post('/v1/integrations/reddit/posts/image', requireAuth, async (req, res, next) => {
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
