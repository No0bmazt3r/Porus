import { Router } from 'express'
import { authRateLimiter } from '../../../shared/security/rate-limit.middleware.js'
import { env } from '../../../shared/env.js'
import { TumblrService } from '../tumblr.service.js'
import { authUrlQuerySchema, callbackQuerySchema } from '../tumblr.types.js'
import { logger } from '../../../shared/logger.js'

const log = logger.child({ module: 'tumblr-oauth' })

const webOrigin = env.WEB_ORIGIN.replace(/\/$/, '')

function buildSafeRedirectUrl(redirectTo: string | undefined, origin: string) {
  if (!redirectTo) return new URL('/settings/integrations', origin)
  if (redirectTo.startsWith('/')) return new URL(redirectTo, origin)
  return new URL('/settings/integrations', origin)
}

export function createTumblrAuthRouter(service: TumblrService) {
  const router = Router()

  router.get('/v1/integrations/tumblr/auth-url', authRateLimiter, async (req, res, next) => {
    try {
      const query = authUrlQuerySchema.parse(req.query)
      const authUrl = service.buildAuthUrl(query.userId, query.redirectTo)
      res.status(200).json({ authUrl })
    } catch (error) {
      next(error)
    }
  })

  router.get('/v1/integrations/tumblr/callback', authRateLimiter, async (req, res) => {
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
        return res.redirect(`${webOrigin}/settings/integrations?error=tumblr_connection_failed`)
      }

      const successUrl = buildSafeRedirectUrl(result.redirectTo, webOrigin)
      successUrl.searchParams.set('connected', 'tumblr')
      return res.redirect(successUrl.toString())
    } catch (error) {
      log.error({ err: error }, 'callback failed')
      return res.redirect(`${webOrigin}/settings/integrations?error=tumblr_auth_failed`)
    }
  })

  return router
}
