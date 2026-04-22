import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { BlueskyService } from '../bluesky.service.js'
import { refreshBodySchema, disconnectSchema, setPrimarySchema } from '../bluesky.types.js'

export function createBlueskyConnectionsRouter(service: BlueskyService) {
  const router = Router()

  router.get('/v1/integrations/bluesky/connections', requireAuth, async (_req, res, next) => {
    try {
      const user = getAuthUser(res)
      const connections = await service.listConnections(user.id)
      res.status(200).json({ data: connections })
    } catch (error) {
      next(error)
    }
  })

  router.post('/v1/integrations/bluesky/tokens/refresh', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const input = refreshBodySchema.parse({ ...req.body, userId: user.id })
      const result = await service.refreshToken(input.userId, input.bskyDid)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.delete('/v1/integrations/bluesky/connections/:bskyDid', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const input = disconnectSchema.parse({
        userId: user.id,
        bskyDid: z.string().min(1).parse(req.params.bskyDid),
      })
      const result = await service.disconnectConnection(input.userId, input.bskyDid)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.post('/v1/integrations/bluesky/connections/:bskyDid/primary', requireAuth, async (req, res, next) => {
    try {
      const user = getAuthUser(res)
      const input = setPrimarySchema.parse({
        userId: user.id,
        bskyDid: z.string().min(1).parse(req.params.bskyDid),
      })
      const result = await service.setPrimaryConnection(input.userId, input.bskyDid)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  return router
}
