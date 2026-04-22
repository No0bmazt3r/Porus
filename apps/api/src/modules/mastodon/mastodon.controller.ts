import { Router } from 'express'
import { MastodonService } from './mastodon.service.js'
import { createMastodonAuthRouter } from './routes/auth.routes.js'
import { createMastodonConnectionsRouter } from './routes/connections.routes.js'
import { createMastodonPublishingRouter } from './routes/publishing.routes.js'
import { createMastodonAnalyticsRouter } from './routes/analytics.routes.js'

export function createMastodonRouter(service: MastodonService) {
  const router = Router()

  router.use(createMastodonAuthRouter(service))
  router.use(createMastodonConnectionsRouter(service))
  router.use(createMastodonPublishingRouter(service))
  router.use(createMastodonAnalyticsRouter(service))

  return router
}
