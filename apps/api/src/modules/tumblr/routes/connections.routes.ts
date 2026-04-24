import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { TumblrService } from '../tumblr.service.js'

export function createTumblrConnectionsRouter(service: TumblrService) {
  const router = Router()

  router.get('/v1/integrations/tumblr/connections', requireAuth, async (_req, res, next) => {
    try {
      const user = getAuthUser(res)
      const connections = await service.listConnections(user.id)
      res.status(200).json({ data: connections })
    } catch (error) {
      next(error)
    }
  })

  router.delete(
    '/v1/integrations/tumblr/connections/:tumblrUserName',
    requireAuth,
    async (req, res, next) => {
      try {
        const user = getAuthUser(res)
        const tumblrUserName = z.string().min(1).parse(req.params.tumblrUserName)
        const result = await service.disconnectConnection(user.id, tumblrUserName)
        res.status(200).json(result)
      } catch (error) {
        next(error)
      }
    }
  )

  router.post(
    '/v1/integrations/tumblr/connections/:tumblrUserName/primary',
    requireAuth,
    async (req, res, next) => {
      try {
        const user = getAuthUser(res)
        const tumblrUserName = z.string().min(1).parse(req.params.tumblrUserName)
        const result = await service.setPrimaryConnection(user.id, tumblrUserName)
        res.status(200).json(result)
      } catch (error) {
        next(error)
      }
    }
  )

  return router
}
