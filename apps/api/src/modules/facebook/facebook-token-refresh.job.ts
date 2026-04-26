import cron from 'node-cron'
import { FacebookTokenRefreshService } from './facebook-token-refresh.service.js'
import { logger } from '../../shared/logger.js'

const log = logger.child({ module: 'facebook-token-refresh' })

export function scheduleFacebookTokenRefreshJob(service: FacebookTokenRefreshService) {
  // Daily — FB page tokens are long-lived; user tokens are 60d
  return cron.schedule('0 2 * * *', async () => {
    try {
      const result = await service.refreshExpiringTokens()
      if (result.checked > 0) log.info(result, 'token refresh complete')
    } catch (err) {
      log.error({ err }, 'token refresh failed')
    }
  })
}
