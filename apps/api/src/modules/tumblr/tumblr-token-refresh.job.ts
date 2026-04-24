import cron from 'node-cron'
import { TumblrTokenRefreshService } from './tumblr-token-refresh.service.js'

export function scheduleTumblrTokenRefreshJob(service: TumblrTokenRefreshService) {
  // Run every hour — tokens are long-lived but cheap to check
  return cron.schedule('0 * * * *', async () => {
    try {
      const result = await service.refreshExpiringTokens()
      if (result.checked > 0) {
        console.info('[tumblr] token refresh job complete', result)
      }
    } catch (error) {
      console.error('[tumblr] token refresh job failed', error)
    }
  })
}
