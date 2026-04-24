import cron from 'node-cron'
import { PinterestTokenRefreshService } from './pinterest-token-refresh.service.js'

export function schedulePinterestTokenRefreshJob(service: PinterestTokenRefreshService) {
  // Run daily at 3am — access tokens last 30 days
  return cron.schedule('0 3 * * *', async () => {
    try {
      const result = await service.refreshExpiringTokens()
      if (result.checked > 0) console.info('[pinterest] token refresh complete', result)
    } catch (error) {
      console.error('[pinterest] token refresh failed', error)
    }
  })
}
