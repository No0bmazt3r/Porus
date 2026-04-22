import cron from 'node-cron'
import { RedditTokenRefreshService } from './reddit-token-refresh.service.js'
import { RedditRepository } from './reddit.repository.js'

export async function runRedditTokenRefreshJob() {
  const service = new RedditTokenRefreshService(new RedditRepository())
  return service.refreshExpiringTokens()
}

export function scheduleRedditTokenRefreshJob(service: RedditTokenRefreshService) {
  // Run every 30 minutes — access tokens only last 1 hour
  return cron.schedule('*/30 * * * *', async () => {
    try {
      const result = await service.refreshExpiringTokens()
      console.info('[reddit] token refresh job complete', result)
    } catch (error) {
      console.error('[reddit] token refresh job failed', error)
    }
  })
}
