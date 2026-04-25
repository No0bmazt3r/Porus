import { createYoutubeRouter } from './youtube.controller.js'
import type { YoutubeAnalyticsService } from './youtube-analytics.service.js'
import type { YoutubeService } from './youtube.service.js'
import type { YoutubeTokenRefreshService } from './youtube-token-refresh.service.js'
import { scheduleYoutubeTokenRefreshJob } from './youtube-token-refresh.job.js'

export function createYoutubeModule(deps: {
  service: YoutubeService
  analyticsService: YoutubeAnalyticsService
}) {
  return { router: createYoutubeRouter(deps.service), analyticsService: deps.analyticsService }
}

export function createYoutubeBackgroundJobs(deps: {
  tokenRefreshService: YoutubeTokenRefreshService
}) {
  return [scheduleYoutubeTokenRefreshJob(deps.tokenRefreshService)]
}
