import { Router } from 'express'
import { z } from 'zod'
import { InstagramService } from '../instagram.service.js'
import {
  disconnectConnectionSchema,
  listConnectionsQuerySchema,
  refreshBodySchema,
  setPrimaryConnectionSchema,
} from './schemas.js'

export function createInstagramConnectionsRouter(service: InstagramService) {
  const router = Router()

  router.get('/v1/integrations/instagram/connections', async (req, res, next) => {
    try {
      const query = listConnectionsQuerySchema.parse(req.query)
      const connections = await service.listConnections(query.userId)
      res.status(200).json({ data: connections })
    } catch (error) {
      next(error)
    }
  })

  router.post('/v1/integrations/instagram/tokens/refresh', async (req, res, next) => {
    try {
      const input = refreshBodySchema.refreshTokenSchema.parse(req.body)
      const result = await service.refreshToken(input.userId, input.igUserId)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.delete('/v1/integrations/instagram/connections/:igUserId', async (req, res, next) => {
    try {
      const input = disconnectConnectionSchema.parse({
        userId: req.query.userId,
        igUserId: z.string().min(1).parse(req.params.igUserId),
      })

      const result = await service.disconnectConnection(input.userId, input.igUserId)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.post('/v1/integrations/instagram/connections/:igUserId/primary', async (req, res, next) => {
    try {
      const input = setPrimaryConnectionSchema.parse({
        userId: req.body.userId ?? req.query.userId,
        igUserId: z.string().min(1).parse(req.params.igUserId),
      })

      const result = await service.setPrimaryConnection(input.userId, input.igUserId)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  return router
}
