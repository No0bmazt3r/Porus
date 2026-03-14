import { Router } from 'express'
import { z } from 'zod'
import { env } from '../../shared/env.js'
import { InstagramService } from './instagram.service.js'
import {
  accountInsightsQuerySchema,
  postCarouselSchema,
  postImageSchema,
  postVideoSchema,
  refreshTokenSchema,
  schedulePostSchema,
} from './instagram.types.js'

// Normalise WEB_ORIGIN: strip trailing slash, used for callback redirects
const webOrigin = env.WEB_ORIGIN.replace(/\/$/, '')

const authUrlQuerySchema = z.object({
  userId: z.string().min(1),
  redirectTo: z.string().optional(),
})

// Meta sends error callbacks WITHOUT code/state, so every field is optional
const callbackQuerySchema = z.object({
  code: z.string().optional(),
  state: z.string().optional(),
  error: z.string().optional(),
  error_description: z.string().optional(),
})

const listConnectionsQuerySchema = z.object({
  userId: z.string().min(1),
})

const postInsightsQuerySchema = z.object({
  userId: z.string().min(1),
  igUserId: z.string().min(1),
  mediaType: z.string().optional(),
})

const followersQuerySchema = z.object({
  userId: z.string().min(1),
  igUserId: z.string().min(1),
})

export function createInstagramRouter(service: InstagramService) {
  const router = Router()

  router.get('/v1/integrations/instagram/auth-url', (req, res, next) => {
    try {
      const query = authUrlQuerySchema.parse(req.query)
      const authUrl = service.createAuthUrl(query.userId, query.redirectTo)

      console.info('[instagram] auth-url generated', {
        userId: query.userId,
        hasRedirectTo: Boolean(query.redirectTo),
      })

      res.status(200).json({
        authUrl,
      })
    } catch (error) {
      next(error)
    }
  })

  router.get('/v1/integrations/instagram/callback', async (req, res, _next) => {
    try {
      const query = callbackQuerySchema.parse(req.query)

      console.info('[instagram] callback received', {
        hasCode: Boolean(query.code),
        hasState: Boolean(query.state),
        error: query.error ?? null,
      })

      // Meta sends error-only callbacks (no code/state) when the user denies permission
      if (query.error) {
        const desc = query.error_description ?? query.error
        console.warn('[instagram] callback error redirect', { reason: desc })
        return res.redirect(
          `${webOrigin}/settings/integrations?error=${encodeURIComponent(desc)}`
        )
      }

      if (!query.code || !query.state) {
        console.warn('[instagram] callback missing params redirect')
        return res.redirect(
          `${webOrigin}/settings/integrations?error=missing_oauth_params`
        )
      }

      const result = await service.handleCallback(query.code, query.state)

      if (!result.connected) {
        console.warn('[instagram] callback no linked account redirect', {
          userId: result.userId,
        })
        return res.redirect(
          `${webOrigin}/settings/integrations?error=no_instagram_account_found`
        )
      }

      console.info('[instagram] callback success redirect', {
        userId: result.userId,
        connections: result.connections.length,
      })

      return res.redirect(
        `${webOrigin}/settings/integrations?connected=instagram`
      )
    } catch (error) {
      console.error('Instagram OAuth callback error:', error)
      return res.redirect(
        `${webOrigin}/settings/integrations?error=instagram_auth_failed`
      )
    }
  })

  router.get('/v1/integrations/instagram/connections', async (req, res, next) => {
    try {
      const query = listConnectionsQuerySchema.parse(req.query)
      const connections = await service.listConnections(query.userId)
      res.status(200).json({ data: connections })
    } catch (error) {
      next(error)
    }
  })

  router.post('/v1/integrations/instagram/post-image', async (req, res, next) => {
    try {
      const input = postImageSchema.parse(req.body)
      const result = await service.postImage(input)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.post('/v1/integrations/instagram/post-video', async (req, res, next) => {
    try {
      const input = postVideoSchema.parse(req.body)
      const result = await service.postVideo(input)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.post('/v1/integrations/instagram/post-carousel', async (req, res, next) => {
    try {
      const input = postCarouselSchema.parse(req.body)
      const result = await service.postCarousel(input)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.post('/v1/integrations/instagram/schedule-post', async (req, res, next) => {
    try {
      const input = schedulePostSchema.parse(req.body)
      const result = await service.schedulePost(input)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.get('/v1/integrations/instagram/insights/post/:mediaId', async (req, res, next) => {
    try {
      const query = postInsightsQuerySchema.parse(req.query)
      const mediaId = z.string().min(1).parse(req.params.mediaId)

      const result = await service.getPostInsights(
        query.userId,
        query.igUserId,
        mediaId,
        query.mediaType
      )

      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.get('/v1/integrations/instagram/insights/account/:igUserId', async (req, res, next) => {
    try {
      const igUserId = z.string().min(1).parse(req.params.igUserId)
      const userId = z.string().min(1).parse(req.query.userId)
      const query = accountInsightsQuerySchema.parse(req.query)

      const result = await service.getAccountInsights(
        userId,
        igUserId,
        query.period,
        query.since,
        query.until
      )

      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.get('/v1/integrations/instagram/followers/:igUserId', async (req, res, next) => {
    try {
      const igUserId = z.string().min(1).parse(req.params.igUserId)
      const query = followersQuerySchema.parse({ ...req.query, igUserId })
      const result = await service.getFollowerStats(query.userId, query.igUserId)

      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  router.post('/v1/integrations/instagram/tokens/refresh', async (req, res, next) => {
    try {
      const input = refreshTokenSchema.parse(req.body)
      const result = await service.refreshToken(input.userId, input.igUserId)
      res.status(200).json(result)
    } catch (error) {
      next(error)
    }
  })

  return router
}
