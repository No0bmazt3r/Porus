import type { NextFunction, Request, Response } from 'express'
import { verifyToken } from '@clerk/backend'

export type AuthUser = {
  id: string
  plan: 'free' | 'pro' | 'enterprise'
}

export type RequestAuth = {
  userId: string
  sessionId?: string
}

type ClerkAuthedRequest = Request & {
  auth?: RequestAuth
}

function resolveBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }

  const token = authHeader.slice('Bearer '.length).trim()
  return token.length > 0 ? token : null
}

function resolvePlan(req: Request): AuthUser['plan'] {
  const rawPlan = req.header('x-user-plan')?.toLowerCase()
  if (rawPlan === 'pro' || rawPlan === 'enterprise') {
    return rawPlan
  }

  return 'free'
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = resolveBearerToken(req)

  if (!token) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Missing authorization header',
    })
    return
  }

  try {
    const payload = await verifyToken(token, {
      secretKey: process.env.CLERK_SECRET_KEY,
    })

    if (!payload.sub) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid token payload',
      })
      return
    }

    const authContext: RequestAuth = {
      userId: payload.sub,
      sessionId: typeof payload.sid === 'string' ? payload.sid : undefined,
    }

    ;(req as ClerkAuthedRequest).auth = authContext
    res.locals.user = {
      id: payload.sub,
      plan: resolvePlan(req),
    } satisfies AuthUser

    next()
  } catch (error) {
    console.error('Auth error:', error)
    res.status(401).json({
      error: 'Unauthorized',
      message: 'You must be signed in to access this resource',
    })
  }
}

export function requireOwner(resourceUserIdGetter: (req: Request) => string | null | undefined) {
  return (req: Request, res: Response, next: NextFunction) => {
    const auth = (req as ClerkAuthedRequest).auth

    if (!auth?.userId) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'You must be signed in to access this resource',
      })
      return
    }

    const resourceUserId = resourceUserIdGetter(req)

    if (!resourceUserId) {
      res.status(404).json({
        error: 'Not Found',
        message: 'Resource not found',
      })
      return
    }

    if (auth.userId !== resourceUserId) {
      res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have permission to access this resource',
      })
      return
    }

    next()
  }
}

export function getAuthUser(res: Response): AuthUser {
  return res.locals.user as AuthUser
}

export function getRequestAuth(req: Request): RequestAuth | undefined {
  return (req as ClerkAuthedRequest).auth
}