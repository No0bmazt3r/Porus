import { createPinterestRouter } from './pinterest.controller.js'
import type { PinterestAnalyticsService } from './pinterest-analytics.service.js'
import type { PinterestService } from './pinterest.service.js'
import type { PinterestTokenRefreshService } from './pinterest-token-refresh.service.js'
import { schedulePinterestTokenRefreshJob } from './pinterest-token-refresh.job.js'

export function createPinterestModule(deps: {
  service: PinterestService
  analyticsService: PinterestAnalyticsService
}) {
  return { router: createPinterestRouter(deps.service), analyticsService: deps.analyticsService }
}

export function createPinterestBackgroundJobs(deps: {
  tokenRefreshService: PinterestTokenRefreshService
}) {
  return [schedulePinterestTokenRefreshJob(deps.tokenRefreshService)]
}
