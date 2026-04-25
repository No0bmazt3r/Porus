import { createRedditRouter } from './reddit.controller.js'
import type { RedditAnalyticsService } from './reddit-analytics.service.js'
import type { RedditService } from './reddit.service.js'
import type { RedditTokenRefreshService } from './reddit-token-refresh.service.js'
import { scheduleRedditTokenRefreshJob } from './reddit-token-refresh.job.js'

export function createRedditModule(deps: {
  service: RedditService
  analyticsService: RedditAnalyticsService
}) {
  return {
    router: createRedditRouter(deps.service),
    analyticsService: deps.analyticsService,
  }
}

export function createRedditBackgroundJobs(deps: {
  tokenRefreshService: RedditTokenRefreshService
}) {
  return [scheduleRedditTokenRefreshJob(deps.tokenRefreshService)]
}
