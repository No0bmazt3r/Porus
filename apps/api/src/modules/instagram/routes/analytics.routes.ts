import { Router } from 'express'
import { z } from 'zod'
import { InstagramService } from '../instagram.service.js'
import { analyticsQuerySchema } from './schemas.js'

export function createInstagramAnalyticsRouter(service: InstagramService) {
  const router = Router()

  router.get('/v1/integrations/instagram/insights/post/:mediaId', async (req, res, next) => {
    try {
      const query = analyticsQuerySchema.postInsightsQuerySchema.parse(req.query)
      const mediaId = z.string().min(1).parse(req.params.mediaId)

      const result = await service.getPostInsights(
        query.userId,
        query.igUserId,
        mediaId,
        query.mediaType
      )

      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.get('/v1/integrations/instagram/insights/account', async (req, res, next) => {
    try {
      const userId = z.string().min(1).parse(req.query.userId)
      const query = analyticsQuerySchema.accountInsightsQuerySchema.parse(req.query)

      const result = await service.getAccountInsights(
        userId,
        undefined,
        query.period,
        query.since,
        query.until
      )

      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.get('/v1/integrations/instagram/insights/account/:igUserId', async (req, res, next) => {
    try {
      const igUserId = z.string().min(1).parse(req.params.igUserId)
      const userId = z.string().min(1).parse(req.query.userId)
      const query = analyticsQuerySchema.accountInsightsQuerySchema.parse(req.query)

      const result = await service.getAccountInsights(
        userId,
        igUserId,
        query.period,
        query.since,
        query.until
      )

      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.get('/v1/integrations/instagram/followers', async (req, res, next) => {
    try {
      const query = analyticsQuerySchema.followersQuerySchema.parse(req.query)
      const result = await service.getFollowerStats(query.userId, query.igUserId)

      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.get('/v1/integrations/instagram/followers/:igUserId', async (req, res, next) => {
    try {
      const igUserId = z.string().min(1).parse(req.params.igUserId)
      const query = analyticsQuerySchema.followersQuerySchema.parse({ ...req.query, igUserId })
      const result = await service.getFollowerStats(query.userId, query.igUserId)

      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  return router
}
