import cron from 'node-cron'
import { MastodonTokenRefreshService } from './mastodon-token-refresh.service.js'
import { MastodonRepository } from './mastodon.repository.js'

export async function runMastodonTokenRefreshJob() {
  const service = new MastodonTokenRefreshService(new MastodonRepository())
  return service.refreshExpiringTokens()
}

export function scheduleMastodonTokenRefreshJob(service: MastodonTokenRefreshService) {
  return cron.schedule('0 3 * * *', async () => {
    try {
      const result = await service.refreshExpiringTokens()
      console.info('[mastodon] token refresh job complete', result)
    } catch (error) {
      console.error('[mastodon] token refresh job failed', error)
    }
  })
}
