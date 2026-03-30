import { Router } from 'express'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { MastodonService } from '../mastodon.service.js'
import { postTextSchema, postImageSchema } from '../mastodon.types.js'

export function createMastodonPublishingRouter(service: MastodonService) {
  const router = Router()

  // POST /v1/integrations/mastodon/post-text
  router.post('/v1/integrations/mastodon/post-text', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const input = postTextSchema.parse({ ...req.body, userId: user.id })
      const result = await service.postText(input)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  // POST /v1/integrations/mastodon/post-image
  router.post('/v1/integrations/mastodon/post-image', requireAuth, async (req, res, next) => {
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
