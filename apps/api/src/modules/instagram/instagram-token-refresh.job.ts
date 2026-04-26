import cron from 'node-cron'
import { InstagramTokenRefreshService } from './instagram-token-refresh.service.js'
import { InstagramRepository } from './instagram.repository.js'
import { InstagramClient } from './instagram.client.js'
import { logger } from '../../shared/logger.js'

const log = logger.child({ module: 'instagram-token-refresh' })

export async function runInstagramTokenRefreshJob() {
  const service = new InstagramTokenRefreshService(new InstagramRepository(), new InstagramClient())
  return service.refreshExpiringTokens()
}

export function scheduleInstagramTokenRefreshJob(service: InstagramTokenRefreshService) {
  return cron.schedule('0 3 * * *', async () => {
    try {
      const result = await service.refreshExpiringTokens()
      log.info(result, 'token refresh job complete')
    } catch (err) {
      log.error({ err }, 'token refresh job failed')
    }
  })
}
