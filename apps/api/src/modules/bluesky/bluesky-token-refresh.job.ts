import cron from 'node-cron'
import { BlueskyTokenRefreshService } from './bluesky-token-refresh.service.js'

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
