import { createPinterestRouter } from './pinterest.controller.js'
import { PinterestAnalyticsService } from './pinterest-analytics.service.js'
import { PinterestClient } from './pinterest.client.js'
import { PinterestRepository } from './pinterest.repository.js'
import { PinterestService } from './pinterest.service.js'
import { PinterestTokenRefreshService } from './pinterest-token-refresh.service.js'
import { schedulePinterestTokenRefreshJob } from './pinterest-token-refresh.job.js'

export function createPinterestModule() {
  const repository = new PinterestRepository()
  const client = new PinterestClient()
  const service = new PinterestService(repository, client)
  const analyticsService = new PinterestAnalyticsService(repository, client)

  return { router: createPinterestRouter(service), analyticsService }
}

export function createPinterestBackgroundJobs() {
  const repository = new PinterestRepository()
  const tokenRefreshService = new PinterestTokenRefreshService(repository)
  return [schedulePinterestTokenRefreshJob(tokenRefreshService)]
}
