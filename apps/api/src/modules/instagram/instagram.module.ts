import { createInstagramRouter } from './instagram.controller.js'
import type { InstagramAnalyticsService } from './instagram-analytics.service.js'
import type { InstagramService } from './instagram.service.js'
import type { InstagramTokenRefreshService } from './instagram-token-refresh.service.js'
import { scheduleInstagramTokenRefreshJob } from './instagram-token-refresh.job.js'

export function createInstagramModule(deps: {
  service: InstagramService
  analyticsService: InstagramAnalyticsService
}) {
  return {
    router: createInstagramRouter(deps.service),
    analyticsService: deps.analyticsService,
  }
}

export function createInstagramBackgroundJobs(deps: {
  tokenRefreshService: InstagramTokenRefreshService
}) {
  return [scheduleInstagramTokenRefreshJob(deps.tokenRefreshService)]
}
