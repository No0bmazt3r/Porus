import { scheduleQuotaCheckJob } from '../jobs/quota-check.job.js'
import { scheduleStatusSyncJob } from '../jobs/status-sync.job.js'
import { LibraryRepository } from '../modules/library/library.repository.js'
import { MediaRepository } from '../modules/media/media.repository.js'
import { MediaService } from '../modules/media/media.service.js'
import { MinioClient } from '../modules/media/minio.client.js'
import { SchedulerRepository } from '../modules/scheduler/scheduler.repository.js'
import { createInstagramBackgroundJobs } from '../modules/instagram/instagram.module.js'
import { PublishWorker } from '../workers/publish.worker.js'
import { InstagramPublishStrategy } from '../workers/strategies/instagram.strategy.js'
import { PublishStrategyRegistry } from '../workers/strategies/strategy.registry.js'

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

  const worker = new PublishWorker(
    strategies,
    schedulerRepository,
    libraryRepository,
    mediaService
  )

  return {
    async stop() {
      await worker.close()
    },
  }
}

export function startCronProcess() {
  const jobs: Stoppable[] = [
    ...createInstagramBackgroundJobs(),
    scheduleStatusSyncJob(),
    scheduleQuotaCheckJob(),
  ]

  return {
    stop() {
      for (const job of jobs) {
        job.stop()
      }
    },
  }
}