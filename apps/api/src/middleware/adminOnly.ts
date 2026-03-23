import type { NextFunction, Request, Response } from 'express'
import { createClerkClient } from '@clerk/backend'
import { getRequestAuth } from './auth.js'

const clerkClient = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY,
})

export async function requireAdmin(req: Request, res: Response, next: NextFunction) {
  try {
    const auth = getRequestAuth(req)

    if (!auth?.userId) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'You must be signed in to access this resource',
      })
      return
    }

    const user = await clerkClient.users.getUser(auth.userId)
    const role =
      user.publicMetadata && typeof user.publicMetadata === 'object'
        ? (user.publicMetadata as Record<string, unknown>).role
        : undefined

    if (role !== 'admin') {
      res.status(403).json({
        error: 'Forbidden',
        message: 'You do not have permission to access this resource',
      })
      return
    }

    next()
  } catch (error) {
    console.error('Admin check failed:', error)
    res.status(403).json({
      error: 'Forbidden',
      message: 'You do not have permission to access this resource',
    })
  }
}