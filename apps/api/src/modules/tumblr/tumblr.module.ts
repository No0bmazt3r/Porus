import { createTumblrRouter } from './tumblr.controller.js'
import { TumblrAnalyticsService } from './tumblr-analytics.service.js'
import { TumblrClient } from './tumblr.client.js'
import { TumblrRepository } from './tumblr.repository.js'
import { TumblrService } from './tumblr.service.js'
import { TumblrTokenRefreshService } from './tumblr-token-refresh.service.js'
import { scheduleTumblrTokenRefreshJob } from './tumblr-token-refresh.job.js'

export function createTumblrModule() {
  const repository = new TumblrRepository()
  const client = new TumblrClient()
  const service = new TumblrService(repository, client)
  const analyticsService = new TumblrAnalyticsService(repository, client)

  return {
    router: createTumblrRouter(service),
    analyticsService,
  }
}

export function createTumblrBackgroundJobs() {
  const repository = new TumblrRepository()
  const tokenRefreshService = new TumblrTokenRefreshService(repository)
  return [scheduleTumblrTokenRefreshJob(tokenRefreshService)]
}
