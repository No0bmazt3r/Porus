import cron from 'node-cron'
import { BlueskyTokenRefreshService } from './bluesky-token-refresh.service.js'
import { BlueskyRepository } from './bluesky.repository.js'
import { BlueskyClient } from './bluesky.client.js'
import { logger } from '../../shared/logger.js'

const log = logger.child({ module: 'bluesky-token-refresh' })

export async function runBlueskyTokenRefreshJob() {
  const service = new BlueskyTokenRefreshService(new BlueskyRepository(), new BlueskyClient())
  return service.refreshExpiringTokens()
}

export function scheduleBlueskyTokenRefreshJob(service: BlueskyTokenRefreshService) {
  return cron.schedule('0 4 * * *', async () => {
    try {
      const result = await service.refreshExpiringTokens()
      log.info(result, 'token refresh job complete')
    } catch (err) {
      log.error({ err }, 'token refresh job failed')
    }
  })
}
