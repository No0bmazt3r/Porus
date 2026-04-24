import { createFacebookRouter } from './facebook.controller.js'
import { FacebookAnalyticsService } from './facebook-analytics.service.js'
import { FacebookClient } from './facebook.client.js'
import { FacebookRepository } from './facebook.repository.js'
import { FacebookService } from './facebook.service.js'
import { FacebookTokenRefreshService } from './facebook-token-refresh.service.js'
import { scheduleFacebookTokenRefreshJob } from './facebook-token-refresh.job.js'

export function createFacebookModule() {
  const repository = new FacebookRepository()
  const client = new FacebookClient()
  const service = new FacebookService(repository, client)
  const analyticsService = new FacebookAnalyticsService(repository, client)

  return { router: createFacebookRouter(service), analyticsService }
}

export function createFacebookBackgroundJobs() {
  const repository = new FacebookRepository()
  const tokenRefreshService = new FacebookTokenRefreshService(repository)
  return [scheduleFacebookTokenRefreshJob(tokenRefreshService)]
}
