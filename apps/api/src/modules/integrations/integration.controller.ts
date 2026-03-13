import { Router } from 'express'
import { IntegrationService } from './integration.service.js'
import { integrationsCatalogResponseSchema } from './integration.types.js'

export function createIntegrationsRouter(service: IntegrationService) {
  const router = Router()
  const isProduction = process.env.NODE_ENV === 'production'

  router.get('/v1/integrations/catalog', async (_req, res, next) => {
    try {
      const payload = await service.getCatalog()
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
