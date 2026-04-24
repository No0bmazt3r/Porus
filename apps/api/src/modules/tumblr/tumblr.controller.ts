import { Router } from 'express'
import { TumblrService } from './tumblr.service.js'
import { createTumblrAuthRouter } from './routes/auth.routes.js'
import { createTumblrConnectionsRouter } from './routes/connections.routes.js'
import { createTumblrPublishingRouter } from './routes/publishing.routes.js'
import { createTumblrAnalyticsRouter } from './routes/analytics.routes.js'

export function createTumblrRouter(service: TumblrService) {
  const router = Router()
  router.use(createTumblrAuthRouter(service))
  router.use(createTumblrConnectionsRouter(service))
  router.use(createTumblrPublishingRouter(service))
  router.use(createTumblrAnalyticsRouter(service))
  return router
}
