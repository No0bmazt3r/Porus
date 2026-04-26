import cron from 'node-cron'
import { MastodonTokenRefreshService } from './mastodon-token-refresh.service.js'
import { MastodonRepository } from './mastodon.repository.js'
import { logger } from '../../shared/logger.js'

const log = logger.child({ module: 'mastodon-token-refresh' })

export async function runMastodonTokenRefreshJob() {
  const service = new MastodonTokenRefreshService(new MastodonRepository())
  return service.refreshExpiringTokens()
}

export function scheduleMastodonTokenRefreshJob(service: MastodonTokenRefreshService) {
  return cron.schedule('0 3 * * *', async () => {
    try {
      const result = await service.refreshExpiringTokens()
      log.info(result, 'token refresh job complete')
    } catch (err) {
      log.error({ err }, 'token refresh job failed')
    }
  })
}
