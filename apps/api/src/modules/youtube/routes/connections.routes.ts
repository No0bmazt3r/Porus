import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, getAuthUser } from '../../../middleware/auth.js'
import { YoutubeService } from '../youtube.service.js'

export function createYoutubeConnectionsRouter(service: YoutubeService) {
  const router = Router()

  router.get('/v1/integrations/youtube/connections', requireAuth, async (_req, res, next) => {
    try {
      const user = getAuthUser(res)
      const connections = await service.listConnections(user.id)
      res.status(200).json({ data: connections })
    } catch (error) {
      next(error)
    }
  })

  router.delete(
    '/v1/integrations/youtube/connections/:youtubeChannelId',
    requireAuth,
    async (req, res, next) => {
      try {
        const user = getAuthUser(res)
        const youtubeChannelId = z.string().min(1).parse(req.params.youtubeChannelId)
        const result = await service.disconnectConnection(user.id, youtubeChannelId)
        res.status(200).json(result)
      } catch (error) {
        next(error)
      }
    }
  )

  router.post(
    '/v1/integrations/youtube/connections/:youtubeChannelId/primary',
    requireAuth,
    async (req, res, next) => {
      try {
        const user = getAuthUser(res)
        const youtubeChannelId = z.string().min(1).parse(req.params.youtubeChannelId)
        const result = await service.setPrimaryConnection(user.id, youtubeChannelId)
        res.status(200).json(result)
      } catch (error) {
        next(error)
      }
    }
  )

  return router
}
