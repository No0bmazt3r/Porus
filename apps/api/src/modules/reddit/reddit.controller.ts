import { Router } from 'express'
import { RedditService } from './reddit.service.js'
import { createRedditAuthRouter } from './routes/auth.routes.js'
import { createRedditConnectionsRouter } from './routes/connections.routes.js'
import { createRedditPublishingRouter } from './routes/publishing.routes.js'
import { createRedditAnalyticsRouter } from './routes/analytics.routes.js'

export function createRedditRouter(service: RedditService) {
  const router = Router()

  router.use(createRedditAuthRouter(service))
  router.use(createRedditConnectionsRouter(service))
  router.use(createRedditPublishingRouter(service))
  router.use(createRedditAnalyticsRouter(service))

  return router
}
