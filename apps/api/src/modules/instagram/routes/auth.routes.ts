import { Router } from 'express'
import { env } from '../../../shared/env.js'
import { authRateLimiter } from '../../../shared/security/rate-limit.middleware.js'
import { InstagramService } from '../instagram.service.js'
import {
  authUrlQuerySchema,
  callbackQuerySchema,
  lastOauthDebugQuerySchema,
} from './schemas.js'
import { logger } from '../../../shared/logger.js'

const log = logger.child({ module: 'instagram-oauth' })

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

export function createInstagramAuthRouter(service: InstagramService) {
  const router = Router()

  router.get('/v1/integrations/instagram/auth-url', authRateLimiter, (req, res, next) => {
    try {
      const query = authUrlQuerySchema.parse(req.query)
      const authUrl = service.createAuthUrl(query.userId, query.redirectTo)

      log.info({ userId: query.userId, hasRedirectTo: Boolean(query.redirectTo) }, 'auth-url generated')

      res.status(200).json({ authUrl })
    } catch (error) {
      next(error)
    }
  })

  router.get('/v1/integrations/instagram/callback', authRateLimiter, async (req, res) => {
    try {
      const query = callbackQuerySchema.parse(req.query)

      log.info(
        { hasCode: Boolean(query.code), hasState: Boolean(query.state), error: query.error ?? null },
        'callback received'
      )

      if (query.error) {
        const desc = query.error_description ?? query.error
        log.warn({ reason: desc }, 'callback error redirect')
        return res.redirect(
          `${webOrigin}/settings/integrations?error=${encodeURIComponent(desc)}`
        )
      }

      if (!query.code || !query.state) {
        log.warn('callback missing params redirect')
        return res.redirect(
          `${webOrigin}/settings/integrations?error=missing_oauth_params`
        )
      }

      const result = await service.handleCallback(query.code, query.state)

      if (!result.connected) {
        log.warn({ userId: result.userId }, 'callback no linked account redirect')
        return res.redirect(
          `${webOrigin}/settings/integrations?error=no_instagram_account_found`
        )
      }

      log.info(
        { userId: result.userId, connections: result.connections.length, redirectTo: result.redirectTo },
        'callback success redirect'
      )

      const successUrl = buildSafeRedirectUrl(result.redirectTo, webOrigin)
      successUrl.searchParams.set('connected', 'instagram')

      return res.redirect(successUrl.toString())
    } catch (error) {
      log.error({ err: error }, 'callback failed')
      return res.redirect(`${webOrigin}/settings/integrations?error=instagram_auth_failed`)
    }
  })

  router.get('/v1/integrations/instagram/debug/last-oauth', (req, res, next) => {
    try {
      const query = lastOauthDebugQuerySchema.parse(req.query)
      const debugSnapshot = service.getLastOauthDebug(query.userId)

      res.status(200).json({ data: debugSnapshot })
    } catch (error) {
      next(error)
    }
  })

  return router
}
