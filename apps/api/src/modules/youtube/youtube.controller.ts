import { Router } from 'express'
import { YoutubeService } from './youtube.service.js'
import { createYoutubeAuthRouter } from './routes/auth.routes.js'
import { createYoutubeConnectionsRouter } from './routes/connections.routes.js'
import { createYoutubePublishingRouter } from './routes/publishing.routes.js'
import { createYoutubeAnalyticsRouter } from './routes/analytics.routes.js'

export function createYoutubeRouter(service: YoutubeService) {
  const router = Router()
  router.use(createYoutubeAuthRouter(service))
  router.use(createYoutubeConnectionsRouter(service))
  router.use(createYoutubePublishingRouter(service))
  router.use(createYoutubeAnalyticsRouter(service))
  return router
}
