import { createBlueskyRouter } from './bluesky.controller.js'
import type { BlueskyAnalyticsService } from './bluesky-analytics.service.js'
import type { BlueskyService } from './bluesky.service.js'
import type { BlueskyTokenRefreshService } from './bluesky-token-refresh.service.js'
import { scheduleBlueskyTokenRefreshJob } from './bluesky-token-refresh.job.js'

export function createBlueskyModule(deps: {
  service: BlueskyService
  analyticsService: BlueskyAnalyticsService
}) {
  return {
    router: createBlueskyRouter(deps.service),
    analyticsService: deps.analyticsService,
  }
}

export function createBlueskyBackgroundJobs(deps: {
  tokenRefreshService: BlueskyTokenRefreshService
}) {
  return [scheduleBlueskyTokenRefreshJob(deps.tokenRefreshService)]
}
