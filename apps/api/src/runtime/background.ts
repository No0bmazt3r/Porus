import cron from 'node-cron'
import { scheduleQuotaCheckJob } from '../jobs/quota-check.job.js'
import { scheduleStatusSyncJob } from '../jobs/status-sync.job.js'
import { LibraryRepository } from '../modules/library/library.repository.js'
import { MediaRepository } from '../modules/media/media.repository.js'
import { MediaService } from '../modules/media/media.service.js'
import { MinioClient } from '../modules/media/minio.client.js'
import { SchedulerRepository } from '../modules/scheduler/scheduler.repository.js'
import { ScheduledPostProcessor } from '../modules/scheduler/scheduled-post.processor.js'
import { NotificationRepository } from '../modules/notifications/notification.repository.js'
import { ReliableNotificationService } from '../modules/notifications/reliable-notification.service.js'
import { createCloudflareNotificationAdapter } from '../modules/notifications/cloudflare-worker.adapter.js'
import { PushSubscriptionRepository } from '../modules/notifications/push-subscription.repository.js'
import { scheduleAnalyticsRefreshJob } from '../modules/analytics/analytics-refresh.job.js'
import { AnalyticsService } from '../modules/analytics/analytics.service.js'
import { InstagramAnalyticsService } from '../modules/instagram/instagram-analytics.service.js'
import { InstagramClient } from '../modules/instagram/instagram.client.js'
import { InstagramRepository } from '../modules/instagram/instagram.repository.js'
import { createInstagramBackgroundJobs } from '../modules/instagram/instagram.module.js'
import { PublishWorker } from '../workers/publish.worker.js'
import { InstagramPublishStrategy } from '../workers/strategies/instagram.strategy.js'
import { PublishStrategyRegistry } from '../workers/strategies/strategy.registry.js'
import { env } from '../shared/env.js'
import { prisma } from '../shared/prisma.js'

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

  const notificationRepository = new NotificationRepository(prisma)
  const notificationAdapter = createCloudflareNotificationAdapter()
  const notificationService = new ReliableNotificationService(
    notificationAdapter,
    notificationRepository
  )
  const pushSubscriptionRepository = new PushSubscriptionRepository(prisma)

  const worker = new PublishWorker(
    new ScheduledPostProcessor(
      strategies,
      schedulerRepository,
      libraryRepository,
      mediaService,
      notificationService,
      pushSubscriptionRepository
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

  const notificationRepository = new NotificationRepository(prisma)
  const notificationAdapter = createCloudflareNotificationAdapter()
  const notificationService = new ReliableNotificationService(
    notificationAdapter,
    notificationRepository
  )
  const pushSubscriptionRepository = new PushSubscriptionRepository(prisma)

  const scheduledPostProcessor = new ScheduledPostProcessor(
    strategies,
    schedulerRepository,
    libraryRepository,
    mediaService,
    notificationService,
    pushSubscriptionRepository
  )

  const statusSyncJob = scheduleStatusSyncJob()
  const quotaCheckJob = scheduleQuotaCheckJob()
  const instagramAnalyticsService = new InstagramAnalyticsService(
    new InstagramRepository(),
    new InstagramClient()
  )
  const analyticsService = new AnalyticsService(prisma, instagramAnalyticsService)
  const analyticsRefreshJob = scheduleAnalyticsRefreshJob(analyticsService)

  const jobs: Stoppable[] = [
    ...createInstagramBackgroundJobs(),
    statusSyncJob,
    quotaCheckJob,
    analyticsRefreshJob,
  ]

  // Retry pending notifications every 30 seconds
  const notificationRetryJob = cron.schedule('*/30 * * * * *', async () => {
    const result = await notificationService.processPendingRetries(5)

    if (result.succeeded > 0 || result.failed > 0) {
      console.info('[notifications] processed retries', result)
    }
  })

  jobs.push(notificationRetryJob)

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