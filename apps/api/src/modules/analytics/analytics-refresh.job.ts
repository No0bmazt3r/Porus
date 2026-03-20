import cron from 'node-cron'
import { env } from '../../shared/env.js'
import { AnalyticsService } from './analytics.service.js'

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
      console.info('[analytics] refreshed dashboard snapshots', result)
    }
  })
}
