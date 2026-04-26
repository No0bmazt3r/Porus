import cron from 'node-cron'
import { RedditTokenRefreshService } from './reddit-token-refresh.service.js'
import { RedditRepository } from './reddit.repository.js'
import { logger } from '../../shared/logger.js'

const log = logger.child({ module: 'reddit-token-refresh' })

export async function runRedditTokenRefreshJob() {
  const service = new RedditTokenRefreshService(new RedditRepository())
  return service.refreshExpiringTokens()
}

export function scheduleRedditTokenRefreshJob(service: RedditTokenRefreshService) {
  // Run every 30 minutes — access tokens only last 1 hour
  return cron.schedule('*/30 * * * *', async () => {
    try {
      const result = await service.refreshExpiringTokens()
      log.info(result, 'token refresh job complete')
    } catch (err) {
      log.error({ err }, 'token refresh job failed')
    }
  })
}
