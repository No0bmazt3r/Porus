import cron from 'node-cron'
import { PinterestTokenRefreshService } from './pinterest-token-refresh.service.js'
import { logger } from '../../shared/logger.js'

const log = logger.child({ module: 'pinterest-token-refresh' })

export function schedulePinterestTokenRefreshJob(service: PinterestTokenRefreshService) {
  // Run daily at 3am — access tokens last 30 days
  return cron.schedule('0 3 * * *', async () => {
    try {
      const result = await service.refreshExpiringTokens()
      if (result.checked > 0) log.info(result, 'token refresh complete')
    } catch (err) {
      log.error({ err }, 'token refresh failed')
    }
  })
}
