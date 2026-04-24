import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { PinterestService } from '../pinterest.service.js'

export function createPinterestConnectionsRouter(service: PinterestService) {
  const router = Router()

  router.get('/v1/integrations/pinterest/connections', requireAuth, async (_req, res, next) => {
    try {
      const user = getAuthUser(res)
      const connections = await service.listConnections(user.id)
      res.status(200).json({ data: connections })
    } catch (error) {
      next(error)
    }
  })

  router.delete(
    '/v1/integrations/pinterest/connections/:pinterestUserId',
    requireAuth,
    async (req, res, next) => {
      try {
        const user = getAuthUser(res)
        const pinterestUserId = z.string().min(1).parse(req.params.pinterestUserId)
        const result = await service.disconnectConnection(user.id, pinterestUserId)
        res.status(200).json(result)
      } catch (error) {
        next(error)
      }
    }
  )

  router.post(
    '/v1/integrations/pinterest/connections/:pinterestUserId/primary',
    requireAuth,
    async (req, res, next) => {
      try {
        const user = getAuthUser(res)
        const pinterestUserId = z.string().min(1).parse(req.params.pinterestUserId)
        const result = await service.setPrimaryConnection(user.id, pinterestUserId)
        res.status(200).json(result)
      } catch (error) {
        next(error)
      }
    }
  )

  return router
}
