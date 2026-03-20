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
import { createCaptionModuleRouter } from './modules/captions/caption.module.js'
import { createLibraryRouter } from './modules/library/library.controller.js'
import { LibraryRepository } from './modules/library/library.repository.js'
import { LibraryService } from './modules/library/library.service.js'
import { PublishQueue } from './modules/scheduler/publish.queue.js'
import { DatabasePublishQueue } from './modules/scheduler/database.publish-queue.js'
import { SchedulerRepository } from './modules/scheduler/scheduler.repository.js'
import { SchedulerService } from './modules/scheduler/scheduler.service.js'
import { createInternalSchedulerRouter } from './modules/scheduler/internal-scheduler.controller.js'
import { ScheduledPostProcessor } from './modules/scheduler/scheduled-post.processor.js'
import { createPlannerRouter } from './modules/planner/planner.controller.js'
import { createWorkerConfirmationRouter } from './modules/scheduler/worker-confirmation.controller.js'
import { NotificationRepository } from './modules/notifications/notification.repository.js'
import { ReliableNotificationService } from './modules/notifications/reliable-notification.service.js'
import { createCloudflareNotificationAdapter } from './modules/notifications/cloudflare-worker.adapter.js'
import { PushSubscriptionRepository } from './modules/notifications/push-subscription.repository.js'
import { createUserPushSubscriptionRouter } from './modules/notifications/push-subscription.controller.js'
import { createAnalyticsRouter } from './modules/analytics/analytics.controller.js'
import { AnalyticsService } from './modules/analytics/analytics.service.js'
import { authMiddleware } from './middleware/auth.middleware.js'
import { errorMiddleware } from './middleware/error.middleware.js'
import { requestContextMiddleware } from './middleware/request-context.middleware.js'
import { env } from './shared/env.js'
import { generalRateLimiter } from './shared/security/rate-limit.middleware.js'
import { InstagramPublishStrategy } from './workers/strategies/instagram.strategy.js'
import { PublishStrategyRegistry } from './workers/strategies/strategy.registry.js'
import { prisma } from './shared/prisma.js'

export function createApp() {
  const app = express()

  const parseBooleanEnv = (value: string | undefined, fallback: boolean) => {
    if (value == null) return fallback
    const normalized = value.trim().toLowerCase()
    if (['1', 'true', 'yes', 'on'].includes(normalized)) return true
    if (['0', 'false', 'no', 'off'].includes(normalized)) return false
    return fallback
  }

  // Railway/Vercel sit behind reverse proxies; trust X-Forwarded-* for rate limiting/IP logic.
  if (parseBooleanEnv(process.env.TRUST_PROXY, process.env.NODE_ENV === 'production')) {
    app.set('trust proxy', 1)
  }

  // Existing module kept intact; includes OAuth/auth + posting + insights + token refresh job.
  const instagramModule = createInstagramModule()

  // Media domain: object storage + media metadata persistence.
  const minioClient = new MinioClient()
  const mediaRepository = new MediaRepository()
  const mediaService = new MediaService(minioClient, mediaRepository)

  // Library domain: content metadata and status transitions.
  const libraryRepository = new LibraryRepository()
  const libraryService = new LibraryService(libraryRepository, mediaRepository)

  const strategies = new PublishStrategyRegistry()
  strategies.register('instagram', new InstagramPublishStrategy())

  const schedulerQueue =
    env.SCHEDULER_DRIVER === 'database' ? new DatabasePublishQueue() : new PublishQueue()

  // Notification domain: reliable delivery with retry + dead-letter handling.
  const notificationRepository = new NotificationRepository(prisma)
  const notificationAdapter = createCloudflareNotificationAdapter()
  const notificationService = new ReliableNotificationService(
    notificationAdapter,
    notificationRepository
  )
  const pushSubscriptionRepository = new PushSubscriptionRepository(prisma)
  const analyticsService = new AnalyticsService(prisma, instagramModule.analyticsService)

  // Scheduler domain: delayed jobs + schedule lifecycle.
  const schedulerRepository = new SchedulerRepository()
  const schedulerService = new SchedulerService(
    schedulerRepository,
    libraryRepository,
    schedulerQueue
  )
  const scheduledPostProcessor = new ScheduledPostProcessor(
    strategies,
    schedulerRepository,
    libraryRepository,
    mediaService,
    notificationService,
    pushSubscriptionRepository
  )

  const extraOrigins = (process.env.WEB_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0)

  const allowVercelPreviewOrigins = parseBooleanEnv(
    process.env.ALLOW_VERCEL_PREVIEW_ORIGINS,
    true
  )
  const vercelPreviewSuffix = (process.env.VERCEL_PREVIEW_SUFFIX ?? '.vercel.app').trim()

  const allowedOrigins = new Set([
    env.WEB_ORIGIN,
    ...extraOrigins,
    'http://localhost:5173',
    'http://localhost:5174',
  ])

  const isAllowedPreviewOrigin = (origin: string) => {
    if (!allowVercelPreviewOrigins || !origin.startsWith('https://')) {
      return false
    }

    try {
      const host = new URL(origin).hostname
      return host.endsWith(vercelPreviewSuffix)
    } catch {
      return false
    }
  }

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin) || isAllowedPreviewOrigin(origin)) {
          callback(null, true)
          return
        }

        callback(new Error(`CORS blocked origin: ${origin}`))
      },
      credentials: true,
    })
  )

  app.use(requestContextMiddleware)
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
  app.use(
    '/v1/captions',
    authMiddleware,
    createCaptionModuleRouter({ mediaRepository, minioClient })
  )
  app.use('/v1/planner', authMiddleware, createPlannerRouter(schedulerService))
  app.use('/api/scheduled-posts', createWorkerConfirmationRouter(prisma))
  app.use(
    '/v1/user',
    authMiddleware,
    createUserPushSubscriptionRouter(pushSubscriptionRepository, notificationAdapter)
  )
  app.use(
    '/v1/analytics',
    authMiddleware,
    createAnalyticsRouter(analyticsService)
  )
  app.use('/v1/internal/scheduler', createInternalSchedulerRouter(scheduledPostProcessor))

  app.use(errorMiddleware)

  return app
}
