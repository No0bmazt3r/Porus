import { createMastodonRouter } from './mastodon.controller.js'
import { MastodonAnalyticsService } from './mastodon-analytics.service.js'
import { MastodonClient } from './mastodon.client.js'
import { MastodonRepository } from './mastodon.repository.js'
import { MastodonService } from './mastodon.service.js'
import { MastodonTokenRefreshService } from './mastodon-token-refresh.service.js'
import { scheduleMastodonTokenRefreshJob } from './mastodon-token-refresh.job.js'

export function createMastodonModule() {
  const repository = new MastodonRepository()
  const client = new MastodonClient()
  const service = new MastodonService(repository, client)
  const analyticsService = new MastodonAnalyticsService(repository, client)

  return {
    router: createMastodonRouter(service),
    analyticsService,
  }
}

export function createMastodonBackgroundJobs() {
  const repository = new MastodonRepository()
  const tokenRefreshService = new MastodonTokenRefreshService(repository)

  return [scheduleMastodonTokenRefreshJob(tokenRefreshService)]
}
