import { Router } from 'express'
import { authRateLimiter } from '../../../shared/security/rate-limit.middleware.js'
import { env } from '../../../shared/env.js'
import { RedditService } from '../reddit.service.js'
import { authUrlQuerySchema, callbackQuerySchema } from '../reddit.types.js'
import { logger } from '../../../shared/logger.js'

const log = logger.child({ module: 'reddit-oauth' })

const webOrigin = env.WEB_ORIGIN.replace(/\/$/, '')

function buildSafeRedirectUrl(redirectTo: string | undefined, webOriginValue: string) {
  if (!redirectTo) {
    return new URL('/settings/integrations', webOriginValue)
  }

  if (redirectTo.startsWith('/')) {
    return new URL(redirectTo, webOriginValue)
  }

  return new URL('/settings/integrations', webOriginValue)
}

export function createRedditAuthRouter(service: RedditService) {
  const router = Router()

  // GET /v1/integrations/reddit/auth-url?userId=...&redirectTo=...
  router.get('/v1/integrations/reddit/auth-url', authRateLimiter, async (req, res, next) => {
    try {
      const query = authUrlQuerySchema.parse(req.query)
      const authUrl = service.buildAuthUrl(query.userId, query.redirectTo)
      res.status(200).json({ authUrl })
    } catch (error) {
      next(error)
    }
  })

  // GET /v1/integrations/reddit/callback?code=...&state=...
  router.get('/v1/integrations/reddit/callback', authRateLimiter, async (req, res) => {
    try {
      const query = callbackQuerySchema.parse(req.query)

      if (query.error) {
        const desc = query.error_description ?? query.error
        return res.redirect(
          `${webOrigin}/settings/integrations?error=${encodeURIComponent(desc)}`
        )
      }

      if (!query.code || !query.state) {
        return res.redirect(
          `${webOrigin}/settings/integrations?error=missing_oauth_params`
        )
      }

      const result = await service.handleCallback(query.code, query.state)

      if (!result.connected) {
        return res.redirect(
          `${webOrigin}/settings/integrations?error=reddit_connection_failed`
        )
      }

      const successUrl = buildSafeRedirectUrl(result.redirectTo, webOrigin)
      successUrl.searchParams.set('connected', 'reddit')

      return res.redirect(successUrl.toString())
    } catch (error) {
      log.error({ err: error }, 'callback failed')
      return res.redirect(`${webOrigin}/settings/integrations?error=reddit_auth_failed`)
    }
  })

  return router
}
