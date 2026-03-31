import cron from 'node-cron'
import { scheduleQuotaCheckJob } from '../jobs/quota-check.job.js'
import { scheduleStatusSyncJob } from '../jobs/status-sync.job.js'
import { LibraryRepository } from '../modules/library/library.repository.js'
import { MediaRepository } from '../modules/media/media.repository.js'
import { MediaService } from '../modules/media/media.service.js'
import { MinioClient } from '../modules/media/minio.client.js'
import { SchedulerRepository } from '../modules/scheduler/scheduler.repository.js'
import { ScheduledPostProcessor } from '../modules/scheduler/scheduled-post.processor.js'
import { scheduleAnalyticsRefreshJob } from '../modules/analytics/analytics-refresh.job.js'
import { AnalyticsService } from '../modules/analytics/analytics.service.js'
import { InstagramAnalyticsService } from '../modules/instagram/instagram-analytics.service.js'
import { InstagramClient } from '../modules/instagram/instagram.client.js'
import { InstagramRepository } from '../modules/instagram/instagram.repository.js'
import { createInstagramBackgroundJobs } from '../modules/instagram/instagram.module.js'
import { createBlueskyBackgroundJobs } from '../modules/bluesky/bluesky.module.js'
import { createMastodonBackgroundJobs } from '../modules/mastodon/mastodon.module.js'
import { createRedditBackgroundJobs } from '../modules/reddit/reddit.module.js'
import { PublishWorker } from '../workers/publish.worker.js'
import { InstagramPublishStrategy } from '../workers/strategies/instagram.strategy.js'
import { BlueskyPublishStrategy } from '../workers/strategies/bluesky.strategy.js'
import { MastodonPublishStrategy } from '../workers/strategies/mastodon.strategy.js'
import { RedditPublishStrategy } from '../workers/strategies/reddit.strategy.js'
import { PublishStrategyRegistry } from '../workers/strategies/strategy.registry.js'
import { env } from '../shared/env.js'
import { prisma } from '../shared/prisma.js'
import { scheduleCreditsResetJob } from '../modules/image-generator/credits-reset.job.js'

type Stoppable = {
  stop(): void
}

export function startWorkerProcess() {
  const mediaRepository = new MediaRepository()
  const mediaService = new MediaService(new MinioClient(), mediaRepository)
  const libraryRepository = new LibraryRepository()
  const schedulerRepository = new SchedulerRepository()
  const strategies = new PublishStrategyRegistry()

  strategies.register('instagram', new InstagramPublishStrategy())
  strategies.register('bluesky', new BlueskyPublishStrategy())
  strategies.register('mastodon', new MastodonPublishStrategy())
  strategies.register('reddit', new RedditPublishStrategy())

  const worker = new PublishWorker(
    new ScheduledPostProcessor(
      strategies,
      schedulerRepository,
      libraryRepository,
      mediaService
    )
  )

  return {
    async stop() {
      await worker.close()
    },
  }
}

export function startCronProcess() {
  const mediaRepository = new MediaRepository()
  const mediaService = new MediaService(new MinioClient(), mediaRepository)
  const libraryRepository = new LibraryRepository()
  const schedulerRepository = new SchedulerRepository()
  const strategies = new PublishStrategyRegistry()

  strategies.register('instagram', new InstagramPublishStrategy())
  strategies.register('bluesky', new BlueskyPublishStrategy())
  strategies.register('mastodon', new MastodonPublishStrategy())
  strategies.register('reddit', new RedditPublishStrategy())

  const scheduledPostProcessor = new ScheduledPostProcessor(
    strategies,
    schedulerRepository,
    libraryRepository,
    mediaService
  )

  const statusSyncJob = scheduleStatusSyncJob()
  const quotaCheckJob = scheduleQuotaCheckJob()
  const instagramAnalyticsService = new InstagramAnalyticsService(
    new InstagramRepository(),
    new InstagramClient()
  )
  const analyticsService = new AnalyticsService(prisma, instagramAnalyticsService)
  const analyticsRefreshJob = scheduleAnalyticsRefreshJob(analyticsService)

  const creditsResetJob = scheduleCreditsResetJob()

  const jobs: Stoppable[] = [
    ...createInstagramBackgroundJobs(),
    ...createBlueskyBackgroundJobs(),
    ...createMastodonBackgroundJobs(),
    ...createRedditBackgroundJobs(),
    statusSyncJob,
    quotaCheckJob,
    analyticsRefreshJob,
    creditsResetJob,
  ]

  if (env.SCHEDULER_DRIVER === 'database') {
    const processDuePostsJob = cron.schedule('*/1 * * * *', async () => {
      const result = await scheduledPostProcessor.processDuePosts(env.SCHEDULER_PROCESS_BATCH_SIZE)

      if (result.processed > 0) {
        console.info('[scheduler] processed due posts', result)
      }
    })

    jobs.push(processDuePostsJob)
  }

  return {
    stop() {
      for (const job of jobs) {
        job.stop()
      }
    },
  }
}