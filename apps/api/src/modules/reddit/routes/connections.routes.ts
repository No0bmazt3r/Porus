import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { RedditService } from '../reddit.service.js'

export function createRedditConnectionsRouter(service: RedditService) {
  const router = Router()

  // GET /v1/integrations/reddit/connections
  router.get('/v1/integrations/reddit/connections', requireAuth, async (_req, res, next) => {
    try {
      const user = getAuthUser(res)
      const connections = await service.listConnections(user.id)
      res.status(200).json({ data: connections })
    } catch (error) {
      next(error)
    }
  })

  // DELETE /v1/integrations/reddit/connections/:redditUsername
  router.delete(
    '/v1/integrations/reddit/connections/:redditUsername',
    requireAuth,
    async (req, res, next) => {
      try {
        const user = getAuthUser(res)
        const redditUsername = z.string().min(1).parse(req.params.redditUsername)
        const result = await service.disconnectConnection(user.id, redditUsername)
        res.status(200).json(result)
      } catch (error) {
        next(error)
      }
    }
  )

  // POST /v1/integrations/reddit/connections/:redditUsername/primary
  router.post(
    '/v1/integrations/reddit/connections/:redditUsername/primary',
    requireAuth,
    async (req, res, next) => {
      try {
        const user = getAuthUser(res)
        const redditUsername = z.string().min(1).parse(req.params.redditUsername)
        const result = await service.setPrimaryConnection(user.id, redditUsername)
        res.status(200).json(result)
      } catch (error) {
        next(error)
      }
    }
  )

  return router
}
