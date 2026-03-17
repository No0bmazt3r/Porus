import cron from 'node-cron'
import { InstagramTokenRefreshService } from './instagram-token-refresh.service.js'

export function scheduleInstagramTokenRefreshJob(service: InstagramTokenRefreshService) {
  return cron.schedule('0 3 * * *', async () => {
    try {
      const result = await service.refreshExpiringTokens()
      console.info('[instagram] token refresh job complete', result)
    } catch (error) {
      console.error('[instagram] token refresh job failed', error)
    }
  })
}