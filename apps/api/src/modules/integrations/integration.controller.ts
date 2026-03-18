import { Router } from 'express'
import { z } from 'zod'
import { IntegrationService } from './integration.service.js'
import { integrationsCatalogResponseSchema } from './integration.types.js'
import { catalogRateLimiter } from '../../shared/security/rate-limit.middleware.js'

export function createIntegrationsRouter(service: IntegrationService) {
  const router = Router()
  const isProduction = process.env.NODE_ENV === 'production'
  const catalogQuerySchema = z.object({
    userId: z.string().min(1).optional(),
  })

  router.get('/v1/integrations/catalog', catalogRateLimiter, async (req, res, next) => {
    try {
      const query = catalogQuerySchema.parse(req.query)
      const payload = await service.getCatalog(query.userId)
      const validatedPayload = integrationsCatalogResponseSchema.parse(payload)

      res.setHeader(
        'Cache-Control',
        isProduction ? 'public, max-age=60' : 'no-store, max-age=0'
      )
      res.status(200).json(validatedPayload)
    } catch (error) {
      next(error)
    }
  })

  return router
}
