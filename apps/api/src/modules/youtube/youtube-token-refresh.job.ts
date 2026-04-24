import cron from 'node-cron'
import { YoutubeTokenRefreshService } from './youtube-token-refresh.service.js'

export function scheduleYoutubeTokenRefreshJob(service: YoutubeTokenRefreshService) {
  // Every 30 minutes — Google OAuth access tokens expire in 1 hour
  return cron.schedule('*/30 * * * *', async () => {
    try {
      const result = await service.refreshExpiringTokens()
      if (result.checked > 0) console.info('[youtube] token refresh complete', result)
    } catch (error) {
      console.error('[youtube] token refresh failed', error)
    }
  })
}
