import { Router } from 'express'
import { InstagramService } from './instagram.service.js'
import { createInstagramAnalyticsRouter } from './routes/analytics.routes.js'
import { createInstagramAuthRouter } from './routes/auth.routes.js'
import { createInstagramConnectionsRouter } from './routes/connections.routes.js'
import { createInstagramPublishingRouter } from './routes/publishing.routes.js'

// Composes focused routers to keep transport concerns modular and maintainable.
export function createInstagramRouter(service: InstagramService) {
  const router = Router()

  router.use(createInstagramAuthRouter(service))
  router.use(createInstagramConnectionsRouter(service))
  router.use(createInstagramPublishingRouter(service))
  router.use(createInstagramAnalyticsRouter(service))

  return router
}
