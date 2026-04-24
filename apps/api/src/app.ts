import express from 'express'
import cors from 'cors'
import { resolve } from 'node:path'
import { createIntegrationModuleRouter } from './modules/integrations/integration.module.js'
import { createInstagramModule } from './modules/instagram/instagram.module.js'
import { createBlueskyModule } from './modules/bluesky/bluesky.module.js'
import { createMastodonModule } from './modules/mastodon/mastodon.module.js'
import { createRedditModule } from './modules/reddit/reddit.module.js'
import { createTumblrModule } from './modules/tumblr/tumblr.module.js'
import { createPinterestModule } from './modules/pinterest/pinterest.module.js'
import { createYoutubeModule } from './modules/youtube/youtube.module.js'
import { createFacebookModule } from './modules/facebook/facebook.module.js'
import { healthRouter } from './modules/health/health.controller.js'
import { createMediaRouter } from './modules/media/media.controller.js'
import { MediaRepository } from './modules/media/media.repository.js'
import { MediaService } from './modules/media/media.service.js'
import { MinioClient } from './modules/media/minio.client.js'
import { createCaptionModuleRouter } from './modules/captions/caption.module.js'
import { createLibraryRouter } from './modules/library/library.controller.js'
import { LibraryRepository } from './modules/library/library.repository.js'
import { LibraryService } from './modules/library/library.service.js'
import { DatabasePublishQueue } from './modules/scheduler/database.publish-queue.js'
import { SchedulerRepository } from './modules/scheduler/scheduler.repository.js'
import { SchedulerService } from './modules/scheduler/scheduler.service.js'
import { createInternalSchedulerRouter } from './modules/scheduler/internal-scheduler.controller.js'
import { ScheduledPostProcessor } from './modules/scheduler/scheduled-post.processor.js'
import { createPlannerRouter } from './modules/planner/planner.controller.js'
import { createAnalyticsRouter } from './modules/analytics/analytics.controller.js'
import { AnalyticsService } from './modules/analytics/analytics.service.js'
import { chatRouter } from './modules/chat/chat.router.js'
import { onboardingRouter } from './modules/onboarding/onboarding.controller.js'
import {
  createImageGeneratorRouter,
  createCreditsRouter,
} from './modules/image-generator/image-generator.controller.js'
import { ImageGenerationService } from './modules/image-generator/image-generation.service.js'
import { ImageHistoryService } from './modules/image-generator/image-history.service.js'
import { ImageStatsService } from './modules/image-generator/image-stats.service.js'
import { CreditsService } from './modules/image-generator/credits.service.js'
import { requireAuth } from './middleware/auth.js'
import { errorMiddleware } from './middleware/error.middleware.js'
import { requestContextMiddleware } from './middleware/request-context.middleware.js'
import { env } from './shared/env.js'
import { generalRateLimiter } from './shared/security/rate-limit.middleware.js'
import { InstagramPublishStrategy } from './workers/strategies/instagram.strategy.js'
import { BlueskyPublishStrategy } from './workers/strategies/bluesky.strategy.js'
import { MastodonPublishStrategy } from './workers/strategies/mastodon.strategy.js'
import { RedditPublishStrategy } from './workers/strategies/reddit.strategy.js'
import { TumblrPublishStrategy } from './workers/strategies/tumblr.strategy.js'
import { PinterestPublishStrategy } from './workers/strategies/pinterest.strategy.js'
import { YoutubePublishStrategy } from './workers/strategies/youtube.strategy.js'
import { FacebookPublishStrategy } from './workers/strategies/facebook.strategy.js'
import { PublishStrategyRegistry } from './workers/strategies/strategy.registry.js'
import { prisma } from './shared/prisma.js'
import { createSecurityRouter } from './modules/security/security-routes.js'
import { createCronRouter } from './modules/internal/cron.controller.js'
import { NotificationsRepository } from './modules/notifications/notifications.repository.js'
import { NotificationsService } from './modules/notifications/notifications.service.js'
import { createNotificationsRouter } from './modules/notifications/notifications.controller.js'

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
  const blueskyModule = createBlueskyModule()
  const mastodonModule = createMastodonModule()
  const redditModule = createRedditModule()
  const tumblrModule = createTumblrModule()
  const pinterestModule = createPinterestModule()
  const youtubeModule = createYoutubeModule()
  const facebookModule = createFacebookModule()

  // Media domain: object storage + media metadata persistence.
  const minioClient = new MinioClient()
  const mediaRepository = new MediaRepository()
  const mediaService = new MediaService(minioClient, mediaRepository)

  // Library domain: content metadata and status transitions.
  const libraryRepository = new LibraryRepository()
  const libraryService = new LibraryService(libraryRepository, mediaRepository)

  const strategies = new PublishStrategyRegistry()
  strategies.register('instagram', new InstagramPublishStrategy())
  strategies.register('bluesky', new BlueskyPublishStrategy())
  strategies.register('mastodon', new MastodonPublishStrategy())
  strategies.register('reddit', new RedditPublishStrategy())
  strategies.register('tumblr', new TumblrPublishStrategy())
  strategies.register('pinterest', new PinterestPublishStrategy())
  strategies.register('youtube', new YoutubePublishStrategy())
  strategies.register('facebook', new FacebookPublishStrategy())

  const schedulerQueue = new DatabasePublishQueue()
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
    mediaService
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
    env.FRONTEND_URL,
    ...extraOrigins,
    'http://localhost:3000',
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
  app.use(
    express.json({
      verify(req, _res, buf) {
        ;(req as { rawBody?: string }).rawBody = buf.toString('utf8')
      },
    })
  )
  app.use(generalRateLimiter)
  app.use(express.static(resolve(process.cwd(), 'public')))

  // Existing API modules.
  app.use(healthRouter)
  app.use('/api', createSecurityRouter())
  app.use(createIntegrationModuleRouter())
  app.use(instagramModule.router)
  app.use(blueskyModule.router)
  app.use(mastodonModule.router)
  app.use(redditModule.router)
  app.use(tumblrModule.router)
  app.use(pinterestModule.router)
  app.use(youtubeModule.router)
  app.use(facebookModule.router)

  // New content pipeline modules.
  app.use('/v1/media', requireAuth, createMediaRouter(mediaService))
  app.use('/v1/library', requireAuth, createLibraryRouter(libraryService))
  app.use(
    '/v1/captions',
    requireAuth,
    createCaptionModuleRouter({ mediaRepository, minioClient })
  )
  app.use('/v1/planner', requireAuth, createPlannerRouter(schedulerService))
  app.use(
    '/v1/analytics',
    requireAuth,
    createAnalyticsRouter(analyticsService, prisma)
  )
  app.use('/v1/chat', chatRouter)
  app.use('/v1/onboarding', onboardingRouter)
  app.use('/v1/internal/scheduler', createInternalSchedulerRouter(scheduledPostProcessor))
  app.use('/v1/internal/cron', createCronRouter())

  // Image generator & credits — three focused services injected into one router
  const imageGenerationService = new ImageGenerationService()
  const imageHistoryService = new ImageHistoryService()
  const imageStatsService = new ImageStatsService()
  const creditsService = new CreditsService()
  app.use(
    '/v1/image-generator',
    requireAuth,
    createImageGeneratorRouter(imageGenerationService, imageHistoryService, imageStatsService)
  )
  app.use('/v1/credits', requireAuth, createCreditsRouter(creditsService))

  const notificationsService = new NotificationsService(new NotificationsRepository())
  app.use('/v1/notifications', requireAuth, createNotificationsRouter(notificationsService))

  app.use(errorMiddleware)

  return app
}
