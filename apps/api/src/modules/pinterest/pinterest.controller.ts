import { Router } from 'express'
import { PinterestService } from './pinterest.service.js'
import { createPinterestAuthRouter } from './routes/auth.routes.js'
import { createPinterestConnectionsRouter } from './routes/connections.routes.js'
import { createPinterestPublishingRouter } from './routes/publishing.routes.js'
import { createPinterestAnalyticsRouter } from './routes/analytics.routes.js'

export function createPinterestRouter(service: PinterestService) {
  const router = Router()
  router.use(createPinterestAuthRouter(service))
  router.use(createPinterestConnectionsRouter(service))
  router.use(createPinterestPublishingRouter(service))
  router.use(createPinterestAnalyticsRouter(service))
  return router
}
