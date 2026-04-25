import { createMastodonRouter } from './mastodon.controller.js'
import type { MastodonAnalyticsService } from './mastodon-analytics.service.js'
import type { MastodonService } from './mastodon.service.js'
import type { MastodonTokenRefreshService } from './mastodon-token-refresh.service.js'
import { scheduleMastodonTokenRefreshJob } from './mastodon-token-refresh.job.js'

export function createMastodonModule(deps: {
  service: MastodonService
  analyticsService: MastodonAnalyticsService
}) {
  return {
    router: createMastodonRouter(deps.service),
    analyticsService: deps.analyticsService,
  }
}

export function createMastodonBackgroundJobs(deps: {
  tokenRefreshService: MastodonTokenRefreshService
}) {
  return [scheduleMastodonTokenRefreshJob(deps.tokenRefreshService)]
}
