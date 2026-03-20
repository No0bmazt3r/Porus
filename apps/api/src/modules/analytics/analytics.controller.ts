import { Router } from 'express'
import { z } from 'zod'
import { getAuthUser } from '../../middleware/auth.middleware.js'
import { asyncHandler } from '../../middleware/async-handler.js'
import { AnalyticsService } from './analytics.service.js'
import { AnalyticsInsightsController } from './analytics.insights.controller.js'
import { env } from '../../shared/env.js'
import type { PrismaClient } from '@prisma/client'

const analyticsRangeSchema = z.enum(['7days', 'monthly'])
const analyticsTopPostsQuerySchema = z.object({
  range: z.enum(['7days', 'monthly']).default('monthly'),
  platform: z.enum(['all', 'instagram', 'tiktok', 'linkedin', 'twitter', 'facebook', 'youtube']).default('all'),
})
const analyticsPerformanceQuerySchema = z.object({
  range: z.enum(['7days', 'monthly']).default('7days'),
  platform: z.enum(['all', 'instagram', 'tiktok', 'linkedin', 'twitter', 'facebook', 'youtube']).default('all'),
})

function getDebugAllowlist() {
  return (env.ANALYTICS_DEBUG_USER_IDS ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter((value) => value.length > 0)
}

export function createAnalyticsRouter(analyticsService: AnalyticsService, prisma?: PrismaClient): Router {
  const router = Router()
  const debugAllowlist = new Set(getDebugAllowlist())
  let insightsController: AnalyticsInsightsController | null = null

  if (prisma) {
    insightsController = new AnalyticsInsightsController(prisma, analyticsService.getMetricsService())
  }

  router.get('/overview/:range', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const range = analyticsRangeSchema.parse(req.params.range)
    const debugRequested = req.query.debug === '1' || req.query.debug === 'true'
    const includeDebug = debugRequested && debugAllowlist.has(user.id)
    const data = await analyticsService.getOverview(user.id, range, user.plan, includeDebug)

    res.status(200).json({ data })
  }))

  router.get('/top-posts', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const parsedQuery = analyticsTopPostsQuerySchema.parse(req.query)
    const data = await analyticsService.getTopPosts(user.id, parsedQuery.range, parsedQuery.platform)

    res.status(200).json({ data })
  }))

  router.get('/performance', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const parsedQuery = analyticsPerformanceQuerySchema.parse(req.query)
    const data = await analyticsService.getPerformance(user.id, parsedQuery.range, parsedQuery.platform)

    res.status(200).json({ data })
  }))

  router.get('/upcoming-posts', asyncHandler(async (_req, res) => {
    const user = getAuthUser(res)
    const upcomingPosts = await analyticsService.getUpcomingPosts(user.id)

    res.status(200).json({ data: upcomingPosts })
  }))

  // AI Insights endpoints
  if (insightsController) {
    router.get('/insights/:range', asyncHandler(async (req, res) => {
      const user = getAuthUser(res)
      // Add user ID to request headers for controller to use
      req.headers['x-user-id'] = user.id
      await insightsController!.getInsights(req, res)
    }))

    router.get('/insights/:range/summary', asyncHandler(async (req, res) => {
      const user = getAuthUser(res)
      req.headers['x-user-id'] = user.id
      await insightsController!.getInsightsSummary(req, res)
    }))
  }

  return router
}
