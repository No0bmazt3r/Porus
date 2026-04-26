import cron from 'node-cron'
import { TumblrTokenRefreshService } from './tumblr-token-refresh.service.js'
import { logger } from '../../shared/logger.js'

const log = logger.child({ module: 'tumblr-token-refresh' })

export function scheduleTumblrTokenRefreshJob(service: TumblrTokenRefreshService) {
  // Run every hour — tokens are long-lived but cheap to check
  return cron.schedule('0 * * * *', async () => {
    try {
      const result = await service.refreshExpiringTokens()
      if (result.checked > 0) log.info(result, 'token refresh job complete')
    } catch (err) {
      log.error({ err }, 'token refresh job failed')
    }
  })
}
