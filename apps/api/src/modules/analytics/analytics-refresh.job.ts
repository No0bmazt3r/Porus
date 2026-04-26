import cron from 'node-cron'
import { env } from '../../shared/env.js'
import { AnalyticsService } from './analytics.service.js'
import { InstagramAnalyticsService } from '../instagram/instagram-analytics.service.js'
import { InstagramRepository } from '../instagram/instagram.repository.js'
import { InstagramClient } from '../instagram/instagram.client.js'
import { prisma } from '../../shared/prisma.js'
import { logger } from '../../shared/logger.js'

const log = logger.child({ module: 'analytics-refresh-job' })

export async function runAnalyticsRefreshJob() {
  const analyticsService = new AnalyticsService(
    prisma,
    new InstagramAnalyticsService(new InstagramRepository(), new InstagramClient())
  )
  const result = await analyticsService.refreshAllConnectedUsers()
  if (result.processedUsers > 0) {
    log.info({ result }, 'refreshed dashboard snapshots')
  }
  return result
}

function refreshCronExpression(hours: number): string {
  if (hours >= 24) {
    return '0 0 * * *'
  }

  return `0 */${hours} * * *`
}

export function scheduleAnalyticsRefreshJob(analyticsService: AnalyticsService) {
  return cron.schedule(refreshCronExpression(env.ANALYTICS_REFRESH_HOURS), async () => {
    const result = await analyticsService.refreshAllConnectedUsers()
    if (result.processedUsers > 0) {
      log.info({ result }, 'refreshed dashboard snapshots')
    }
  })
}
