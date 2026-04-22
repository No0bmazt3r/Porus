import { Router } from 'express'
import { BlueskyService } from './bluesky.service.js'
import { createBlueskyAuthRouter } from './routes/auth.routes.js'
import { createBlueskyConnectionsRouter } from './routes/connections.routes.js'
import { createBlueskyPublishingRouter } from './routes/publishing.routes.js'
import { createBlueskyAnalyticsRouter } from './routes/analytics.routes.js'

export function createBlueskyRouter(service: BlueskyService) {
  const router = Router()

  router.use(createBlueskyAuthRouter(service))
  router.use(createBlueskyConnectionsRouter(service))
  router.use(createBlueskyPublishingRouter(service))
  router.use(createBlueskyAnalyticsRouter(service))

  return router
}
