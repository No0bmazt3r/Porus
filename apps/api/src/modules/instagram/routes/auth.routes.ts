import { Router } from 'express'
import { env } from '../../../shared/env.js'
import { authRateLimiter } from '../../../shared/security/rate-limit.middleware.js'
import { InstagramService } from '../instagram.service.js'
import {
  authUrlQuerySchema,
  callbackQuerySchema,
  lastOauthDebugQuerySchema,
} from './schemas.js'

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

      console.info('[instagram] auth-url generated', {
        userId: query.userId,
        hasRedirectTo: Boolean(query.redirectTo),
      })

      res.status(200).json({ authUrl })
    } catch (error) {
      next(error)
    }
  })

  router.get('/v1/integrations/instagram/callback', authRateLimiter, async (req, res) => {
    try {
      const query = callbackQuerySchema.parse(req.query)

      console.info('[instagram] callback received', {
        hasCode: Boolean(query.code),
        hasState: Boolean(query.state),
        error: query.error ?? null,
      })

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
        redirectTo: result.redirectTo,
      })

      const successUrl = buildSafeRedirectUrl(result.redirectTo, webOrigin)
      successUrl.searchParams.set('connected', 'instagram')

      return res.redirect(successUrl.toString())
    } catch (error) {
      console.error('Instagram OAuth callback error:', error)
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
