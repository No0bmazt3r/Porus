import cron from 'node-cron'
import { BlueskyTokenRefreshService } from './bluesky-token-refresh.service.js'
import { BlueskyRepository } from './bluesky.repository.js'
import { BlueskyClient } from './bluesky.client.js'

export async function runBlueskyTokenRefreshJob() {
  const service = new BlueskyTokenRefreshService(new BlueskyRepository(), new BlueskyClient())
  return service.refreshExpiringTokens()
}

export function scheduleBlueskyTokenRefreshJob(service: BlueskyTokenRefreshService) {
  return cron.schedule('0 4 * * *', async () => {
    try {
      const result = await service.refreshExpiringTokens()
      console.info('[bluesky] token refresh job complete', result)
    } catch (error) {
      console.error('[bluesky] token refresh job failed', error)
    }
  })
}
