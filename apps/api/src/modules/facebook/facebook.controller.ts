import { Router } from 'express'
import { FacebookService } from './facebook.service.js'
import { createFacebookAuthRouter } from './routes/auth.routes.js'
import { createFacebookConnectionsRouter } from './routes/connections.routes.js'
import { createFacebookPublishingRouter } from './routes/publishing.routes.js'
import { createFacebookAnalyticsRouter } from './routes/analytics.routes.js'

export function createFacebookRouter(service: FacebookService) {
  const router = Router()
  router.use(createFacebookAuthRouter(service))
  router.use(createFacebookConnectionsRouter(service))
  router.use(createFacebookPublishingRouter(service))
  router.use(createFacebookAnalyticsRouter(service))
  return router
}
