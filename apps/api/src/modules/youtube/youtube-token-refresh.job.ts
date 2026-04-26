import cron from 'node-cron'
import { YoutubeTokenRefreshService } from './youtube-token-refresh.service.js'
import { logger } from '../../shared/logger.js'

const log = logger.child({ module: 'youtube-token-refresh' })

export function scheduleYoutubeTokenRefreshJob(service: YoutubeTokenRefreshService) {
  // Every 30 minutes — Google OAuth access tokens expire in 1 hour
  return cron.schedule('*/30 * * * *', async () => {
    try {
      const result = await service.refreshExpiringTokens()
      if (result.checked > 0) log.info(result, 'token refresh complete')
    } catch (err) {
      log.error({ err }, 'token refresh failed')
    }
  })
}
