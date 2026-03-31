import { createRedditRouter } from './reddit.controller.js'
import { RedditAnalyticsService } from './reddit-analytics.service.js'
import { RedditClient } from './reddit.client.js'
import { RedditRepository } from './reddit.repository.js'
import { RedditService } from './reddit.service.js'
import { RedditTokenRefreshService } from './reddit-token-refresh.service.js'
import { scheduleRedditTokenRefreshJob } from './reddit-token-refresh.job.js'

export function createRedditModule() {
  const repository = new RedditRepository()
  const client = new RedditClient()
  const service = new RedditService(repository, client)
  const analyticsService = new RedditAnalyticsService(repository, client)

  return {
    router: createRedditRouter(service),
    analyticsService,
  }
}

export function createRedditBackgroundJobs() {
  const repository = new RedditRepository()
  const tokenRefreshService = new RedditTokenRefreshService(repository)

  return [scheduleRedditTokenRefreshJob(tokenRefreshService)]
}
