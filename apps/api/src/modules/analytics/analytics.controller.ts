import { Router } from 'express'
import { z } from 'zod'
import { getAuthUser } from '../../middleware/auth.middleware.js'
import { asyncHandler } from '../../middleware/async-handler.js'
import { AnalyticsService } from './analytics.service.js'
import { env } from '../../shared/env.js'

const analyticsRangeSchema = z.enum(['7days', 'monthly'])

function getDebugAllowlist() {
  return (env.ANALYTICS_DEBUG_USER_IDS ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter((value) => value.length > 0)
}

export function createAnalyticsRouter(analyticsService: AnalyticsService): Router {
  const router = Router()
  const debugAllowlist = new Set(getDebugAllowlist())

  router.get('/overview/:range', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const range = analyticsRangeSchema.parse(req.params.range)
    const debugRequested = req.query.debug === '1' || req.query.debug === 'true'
    const includeDebug = debugRequested && debugAllowlist.has(user.id)
    const data = await analyticsService.getOverview(user.id, range, includeDebug)

    res.status(200).json({ data })
  }))

  router.get('/upcoming-posts', asyncHandler(async (_req, res) => {
    const user = getAuthUser(res)
    const upcomingPosts = await analyticsService.getUpcomingPosts(user.id)

    res.status(200).json({ data: upcomingPosts })
  }))

  return router
}
