import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { FacebookService } from '../facebook.service.js'

export function createFacebookConnectionsRouter(service: FacebookService) {
  const router = Router()

  router.get('/v1/integrations/facebook/connections', requireAuth, async (_req, res, next) => {
    try {
      const user = getAuthUser(res)
      const connections = await service.listConnections(user.id)
      res.status(200).json({ data: connections })
    } catch (error) {
      next(error)
    }
  })

  router.delete(
    '/v1/integrations/facebook/connections/:pageId',
    requireAuth,
    async (req, res, next) => {
      try {
        const user = getAuthUser(res)
        const pageId = z.string().min(1).parse(req.params.pageId)
        const result = await service.disconnectConnection(user.id, pageId)
        res.status(200).json(result)
      } catch (error) {
        next(error)
      }
    }
  )

  router.post(
    '/v1/integrations/facebook/connections/:pageId/primary',
    requireAuth,
    async (req, res, next) => {
      try {
        const user = getAuthUser(res)
        const pageId = z.string().min(1).parse(req.params.pageId)
        const result = await service.setPrimaryConnection(user.id, pageId)
        res.status(200).json(result)
      } catch (error) {
        next(error)
      }
    }
  )

  return router
}
