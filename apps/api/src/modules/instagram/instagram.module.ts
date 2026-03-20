import { createInstagramRouter } from './instagram.controller.js'
import { InstagramAnalyticsService } from './instagram-analytics.service.js'
import { InstagramClient } from './instagram.client.js'
import { InstagramRepository } from './instagram.repository.js'
import { InstagramService } from './instagram.service.js'
import { scheduleInstagramTokenRefreshJob } from './instagram-token-refresh.job.js'
import { InstagramTokenRefreshService } from './instagram-token-refresh.service.js'

export function createInstagramModule() {
  const repository = new InstagramRepository()
  const client = new InstagramClient()
  const service = new InstagramService(repository, client)
  const analyticsService = new InstagramAnalyticsService(repository, client)

  return {
    router: createInstagramRouter(service),
    analyticsService,
  }
}

export function createInstagramBackgroundJobs() {
  const repository = new InstagramRepository()
  const client = new InstagramClient()
  const tokenRefreshService = new InstagramTokenRefreshService(repository, client)

  return [scheduleInstagramTokenRefreshJob(tokenRefreshService)]
}
