import cron from 'node-cron'
import { FacebookTokenRefreshService } from './facebook-token-refresh.service.js'

export function scheduleFacebookTokenRefreshJob(service: FacebookTokenRefreshService) {
  // Daily — FB page tokens are long-lived; user tokens are 60d
  return cron.schedule('0 2 * * *', async () => {
    try {
      const result = await service.refreshExpiringTokens()
      if (result.checked > 0) console.info('[facebook] token refresh complete', result)
    } catch (error) {
      console.error('[facebook] token refresh failed', error)
    }
  })
}
