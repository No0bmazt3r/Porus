import { createFacebookRouter } from './facebook.controller.js'
import type { FacebookAnalyticsService } from './facebook-analytics.service.js'
import type { FacebookService } from './facebook.service.js'
import type { FacebookTokenRefreshService } from './facebook-token-refresh.service.js'
import { scheduleFacebookTokenRefreshJob } from './facebook-token-refresh.job.js'

export function createFacebookModule(deps: {
  service: FacebookService
  analyticsService: FacebookAnalyticsService
}) {
  return { router: createFacebookRouter(deps.service), analyticsService: deps.analyticsService }
}

export function createFacebookBackgroundJobs(deps: {
  tokenRefreshService: FacebookTokenRefreshService
}) {
  return [scheduleFacebookTokenRefreshJob(deps.tokenRefreshService)]
}
