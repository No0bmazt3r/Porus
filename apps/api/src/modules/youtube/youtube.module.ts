import { createYoutubeRouter } from './youtube.controller.js'
import { YoutubeAnalyticsService } from './youtube-analytics.service.js'
import { YoutubeClient } from './youtube.client.js'
import { YoutubeRepository } from './youtube.repository.js'
import { YoutubeService } from './youtube.service.js'
import { YoutubeTokenRefreshService } from './youtube-token-refresh.service.js'
import { scheduleYoutubeTokenRefreshJob } from './youtube-token-refresh.job.js'

export function createYoutubeModule() {
  const repository = new YoutubeRepository()
  const client = new YoutubeClient()
  const service = new YoutubeService(repository, client)
  const analyticsService = new YoutubeAnalyticsService(repository, client)

  return { router: createYoutubeRouter(service), analyticsService }
}

export function createYoutubeBackgroundJobs() {
  const repository = new YoutubeRepository()
  const tokenRefreshService = new YoutubeTokenRefreshService(repository)
  return [scheduleYoutubeTokenRefreshJob(tokenRefreshService)]
}
