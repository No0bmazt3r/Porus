import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { MastodonService } from '../mastodon.service.js'

export function createMastodonConnectionsRouter(service: MastodonService) {
  const router = Router()

  // GET /v1/integrations/mastodon/connections
  router.get('/v1/integrations/mastodon/connections', requireAuth, async (_req, res, next) => {
    try {
      const user = getAuthUser(res)
      const connections = await service.listConnections(user.id)
      res.status(200).json({ data: connections })
    } catch (error) {
      next(error)
    }
  })

  // DELETE /v1/integrations/mastodon/connections/:mastodonAccountId
  router.delete(
    '/v1/integrations/mastodon/connections/:mastodonAccountId',
    requireAuth,
    async (req, res, next) => {
      try {
        const user = getAuthUser(res)
        const mastodonAccountId = z.string().min(1).parse(req.params.mastodonAccountId)
        const instanceUrl = z.string().min(1).parse(req.query.instanceUrl)
        const result = await service.disconnectConnection(user.id, mastodonAccountId, instanceUrl)
        res.status(200).json(result)
      } catch (error) {
        next(error)
      }
    }
  )

  // POST /v1/integrations/mastodon/connections/:mastodonAccountId/primary
  router.post(
    '/v1/integrations/mastodon/connections/:mastodonAccountId/primary',
    requireAuth,
    async (req, res, next) => {
      try {
        const user = getAuthUser(res)
        const mastodonAccountId = z.string().min(1).parse(req.params.mastodonAccountId)
        const instanceUrl = z.string().min(1).parse(req.body.instanceUrl)
        const result = await service.setPrimaryConnection(user.id, mastodonAccountId, instanceUrl)
        res.status(200).json(result)
      } catch (error) {
        next(error)
      }
    }
  )

  return router
}
