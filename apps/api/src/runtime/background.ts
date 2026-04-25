import cron from 'node-cron'
import { scheduleQuotaCheckJob } from '../jobs/quota-check.job.js'
import { scheduleStatusSyncJob } from '../jobs/status-sync.job.js'
import { ScheduledPostProcessor } from '../modules/scheduler/scheduled-post.processor.js'
import { scheduleAnalyticsRefreshJob } from '../modules/analytics/analytics-refresh.job.js'
import { createInstagramBackgroundJobs } from '../modules/instagram/instagram.module.js'
import { createBlueskyBackgroundJobs } from '../modules/bluesky/bluesky.module.js'
import { createMastodonBackgroundJobs } from '../modules/mastodon/mastodon.module.js'
import { createRedditBackgroundJobs } from '../modules/reddit/reddit.module.js'
import { createTumblrBackgroundJobs } from '../modules/tumblr/tumblr.module.js'
import { createPinterestBackgroundJobs } from '../modules/pinterest/pinterest.module.js'
import { createYoutubeBackgroundJobs } from '../modules/youtube/youtube.module.js'
import { createFacebookBackgroundJobs } from '../modules/facebook/facebook.module.js'
import { env } from '../shared/env.js'
import { scheduleCreditsResetJob } from '../modules/image-generator/credits-reset.job.js'
import { getContainer } from './container.js'

type Stoppable = {
  stop(): void
}

export function startCronProcess() {
  const c = getContainer()

  const scheduledPostProcessor = new ScheduledPostProcessor(
    c.publishStrategyRegistry,
    c.schedulerRepository,
    c.libraryRepository,
    c.mediaService,
    c.notificationsRepository,
    c.prisma
  )

  const statusSyncJob = scheduleStatusSyncJob()
  const quotaCheckJob = scheduleQuotaCheckJob()
  const analyticsRefreshJob = scheduleAnalyticsRefreshJob(c.analyticsService)

  const creditsResetJob = scheduleCreditsResetJob()

  const processDuePostsJob = cron.schedule('*/1 * * * *', async () => {
    const result = await scheduledPostProcessor.processDuePosts(env.SCHEDULER_PROCESS_BATCH_SIZE)

    if (result.processed > 0) {
      console.info('[scheduler] processed due posts', result)
    }
  })

  const jobs: Stoppable[] = [
    ...createInstagramBackgroundJobs({ tokenRefreshService: c.instagram.tokenRefreshService }),
    ...createBlueskyBackgroundJobs({ tokenRefreshService: c.bluesky.tokenRefreshService }),
    ...createMastodonBackgroundJobs({ tokenRefreshService: c.mastodon.tokenRefreshService }),
    ...createRedditBackgroundJobs({ tokenRefreshService: c.reddit.tokenRefreshService }),
    ...createTumblrBackgroundJobs({ tokenRefreshService: c.tumblr.tokenRefreshService }),
    ...createPinterestBackgroundJobs({ tokenRefreshService: c.pinterest.tokenRefreshService }),
    ...createYoutubeBackgroundJobs({ tokenRefreshService: c.youtube.tokenRefreshService }),
    ...createFacebookBackgroundJobs({ tokenRefreshService: c.facebook.tokenRefreshService }),
    statusSyncJob,
    quotaCheckJob,
    analyticsRefreshJob,
    creditsResetJob,
    processDuePostsJob,
  ]

  return {
    stop() {
      for (const job of jobs) {
        job.stop()
      }
    },
  }
}
