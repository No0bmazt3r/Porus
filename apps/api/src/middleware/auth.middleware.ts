import type { NextFunction, Request, Response } from 'express'

export type AuthUser = {
  id: string
  plan: 'free' | 'pro' | 'enterprise'
}

function resolveUserId(req: Request): string | null {
  const fromHeader = req.header('x-user-id')
  if (fromHeader && fromHeader.trim().length > 0) {
    return fromHeader
  }

  const queryUserId = req.query.userId
  if (typeof queryUserId === 'string' && queryUserId.trim().length > 0) {
    return queryUserId
  }

  if (req.body && typeof req.body === 'object') {
    const body = req.body as Record<string, unknown>
    if (typeof body.userId === 'string' && body.userId.trim().length > 0) {
      return body.userId
    }
  }

  return null
}

function resolvePlan(req: Request): AuthUser['plan'] {
  const rawPlan = req.header('x-user-plan')?.toLowerCase()
  if (rawPlan === 'pro' || rawPlan === 'enterprise') {
    return rawPlan
  }

  return 'free'
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const userId = resolveUserId(req)

  if (!userId) {
    res.status(401).json({
      error: 'Unauthorized',
      message: 'Missing user context. Send x-user-id header or userId in request.',
    })
    return
  }

  res.locals.user = {
    id: userId,
    plan: resolvePlan(req),
  } satisfies AuthUser

  next()
}

export function getAuthUser(res: Response): AuthUser {
  return res.locals.user as AuthUser
}
