import { createTumblrRouter } from './tumblr.controller.js'
import type { TumblrAnalyticsService } from './tumblr-analytics.service.js'
import type { TumblrService } from './tumblr.service.js'
import type { TumblrTokenRefreshService } from './tumblr-token-refresh.service.js'
import { scheduleTumblrTokenRefreshJob } from './tumblr-token-refresh.job.js'

export function createTumblrModule(deps: {
  service: TumblrService
  analyticsService: TumblrAnalyticsService
}) {
  return {
    router: createTumblrRouter(deps.service),
    analyticsService: deps.analyticsService,
  }
}

export function createTumblrBackgroundJobs(deps: {
  tokenRefreshService: TumblrTokenRefreshService
}) {
  return [scheduleTumblrTokenRefreshJob(deps.tokenRefreshService)]
}
