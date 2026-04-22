import { createBlueskyRouter } from './bluesky.controller.js'
import { BlueskyAnalyticsService } from './bluesky-analytics.service.js'
import { BlueskyClient } from './bluesky.client.js'
import { BlueskyRepository } from './bluesky.repository.js'
import { BlueskyService } from './bluesky.service.js'
import { BlueskyTokenRefreshService } from './bluesky-token-refresh.service.js'
import { scheduleBlueskyTokenRefreshJob } from './bluesky-token-refresh.job.js'

export function createBlueskyModule() {
  const repository = new BlueskyRepository()
  const client = new BlueskyClient()
  const service = new BlueskyService(repository, client)
  const analyticsService = new BlueskyAnalyticsService(repository, client)

  return {
    router: createBlueskyRouter(service),
    analyticsService,
  }
}

export function createBlueskyBackgroundJobs() {
  const repository = new BlueskyRepository()
  const client = new BlueskyClient()
  const tokenRefreshService = new BlueskyTokenRefreshService(repository, client)

  return [scheduleBlueskyTokenRefreshJob(tokenRefreshService)]
}
