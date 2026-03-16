import express from 'express'
import cors from 'cors'
import { resolve } from 'node:path'
import { createIntegrationModuleRouter } from './modules/integrations/integration.module.js'
import { createInstagramModule } from './modules/instagram/instagram.module.js'
import { healthRouter } from './modules/health/health.controller.js'
import { createMediaRouter } from './modules/media/media.controller.js'
import { MediaRepository } from './modules/media/media.repository.js'
import { MediaService } from './modules/media/media.service.js'
import { MinioClient } from './modules/media/minio.client.js'
import { createLibraryRouter } from './modules/library/library.controller.js'
import { LibraryRepository } from './modules/library/library.repository.js'
import { LibraryService } from './modules/library/library.service.js'
import { PublishQueue } from './modules/scheduler/publish.queue.js'
import { SchedulerRepository } from './modules/scheduler/scheduler.repository.js'
import { SchedulerService } from './modules/scheduler/scheduler.service.js'
import { createPlannerRouter } from './modules/planner/planner.controller.js'
import { authMiddleware } from './middleware/auth.middleware.js'
import { errorMiddleware } from './middleware/error.middleware.js'
import { env } from './shared/env.js'
import { generalRateLimiter } from './shared/security/rate-limit.middleware.js'
import { PublishWorker } from './workers/publish.worker.js'
import { InstagramPublishStrategy } from './workers/strategies/instagram.strategy.js'
import { PublishStrategyRegistry } from './workers/strategies/strategy.registry.js'
import { scheduleQuotaCheckJob } from './jobs/quota-check.job.js'
import { scheduleStatusSyncJob } from './jobs/status-sync.job.js'

export function createApp() {
  const app = express()

  // Existing module kept intact; includes OAuth/auth + posting + insights + token refresh job.
  const instagramModule = createInstagramModule()

  // Media domain: object storage + media metadata persistence.
  const mediaRepository = new MediaRepository()
  const mediaService = new MediaService(new MinioClient(), mediaRepository)

  // Library domain: content metadata and status transitions.
  const libraryRepository = new LibraryRepository()
  const libraryService = new LibraryService(libraryRepository, mediaRepository)

  // Scheduler domain: delayed jobs + schedule lifecycle.
  const schedulerRepository = new SchedulerRepository()
  const schedulerService = new SchedulerService(
    schedulerRepository,
    libraryRepository,
    new PublishQueue()
  )

  // Strategy registry keeps worker Open/Closed for new platforms.
  const strategies = new PublishStrategyRegistry()
  strategies.register('instagram', new InstagramPublishStrategy())
  const worker = new PublishWorker(strategies, schedulerRepository, libraryRepository, mediaService)

  // Background maintenance jobs for scheduling/media domains.
  const statusSyncJob = scheduleStatusSyncJob()
  const quotaCheckJob = scheduleQuotaCheckJob()

  const allowedOrigins = new Set([env.WEB_ORIGIN, 'http://localhost:5173', 'http://localhost:5174'])

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
          callback(null, true)
          return
        }

        callback(new Error(`CORS blocked origin: ${origin}`))
      },
      credentials: true,
    })
  )

  app.use(express.json())
  app.use(generalRateLimiter)
  app.use('/assets', express.static(resolve(process.cwd(), 'public')))

  // Existing API modules.
  app.use(healthRouter)
  app.use(createIntegrationModuleRouter())
  app.use(instagramModule.router)

  // New content pipeline modules.
  app.use('/v1/media', authMiddleware, createMediaRouter(mediaService))
  app.use('/v1/library', authMiddleware, createLibraryRouter(libraryService))
  app.use('/v1/planner', authMiddleware, createPlannerRouter(schedulerService))

  app.use(errorMiddleware)

  return {
    app,
    start() {
      // Instagram module owns its own background job startup.
      instagramModule.startBackgroundJobs()

      // Keep these references live so worker and cron schedulers stay active.
      void worker
      void statusSyncJob
      void quotaCheckJob
    },
  }
}
