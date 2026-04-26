import { Request, Response } from 'express'
import type { PrismaClient } from '@prisma/client'
import { AnalyticsInsightsService } from './analytics.insights.service.js'
import { AnalyticsInsightsRepository } from './analytics.insights.repository.js'
import { AnalyticsMetricsService } from './analytics.metrics.service.js'
import type { AnalyticsRange } from './analytics.types.js'
import type { UserPlan } from './analytics.insights.types.js'
import { logger } from '../../shared/logger.js'

const log = logger.child({ module: 'analytics-insights-controller' })

export class AnalyticsInsightsController {
  private insightsService: AnalyticsInsightsService
  private insightsRepository: AnalyticsInsightsRepository
  private metricsService: AnalyticsMetricsService

  constructor(
    prisma: PrismaClient,
    metricsService: AnalyticsMetricsService
  ) {
    this.insightsService = new AnalyticsInsightsService()
    this.insightsRepository = new AnalyticsInsightsRepository(prisma)
    this.metricsService = metricsService
  }

  /**
   * GET /v1/analytics/insights/:range
   * Returns AI-generated insights based on analytics data
   * Query params: ?plan=free|pro|business&refresh=1&debug=1
   */
  async getInsights(req: Request, res: Response): Promise<void> {
    const userId = req.headers['x-user-id'] as string
    const range = (req.params.range as AnalyticsRange) || '7days'
    const _plan = (req.query.plan as UserPlan) || 'free'
    const debug = req.query.debug === '1'
    const refresh = req.query.refresh === '1'

    if (!userId) {
      res.status(401).json({ error: 'User ID required' })
      return
    }

    // Determine insights period
    const period: '7days' | '30days' =
      range === '7days' || range === 'monthly' ? '7days' : '30days'

    // Check cache
    const cachedSnapshot = await this.insightsRepository.getCachedSnapshot(
      userId,
      period
    )

    try {
      // Return cached if exists and not forcing refresh AND not expired
      if (
        cachedSnapshot &&
        !refresh &&
        !this.insightsRepository.shouldRefresh(cachedSnapshot, _plan)
      ) {
        if (debug) {
          cachedSnapshot.insights.actionItems.push(
            '[DEBUG] Served from cache - refresh not requested'
          )
        }
        res.status(200).json({
          data: cachedSnapshot.insights,
          cached: true,
          expiresAt: cachedSnapshot.expiresAt,
        })
        return
      }

      // Collect current metrics
      const metrics = await this.metricsService.collectOverview(userId, range)

      let insights
      try {
        // Generate fresh insights
        insights = await this.insightsService.generateInsights(
          userId,
          metrics,
          period
        )

        // Cache with appropriate TTL
        const ttlMinutes =
          _plan === 'pro' || _plan === 'business'
            ? 60 // 1 hour for paid plans
            : 1440 // 24 hours for free plan (effectively persistent until manual refresh)

        await this.insightsRepository.saveSnapshot(
          userId,
          insights,
          _plan,
          ttlMinutes
        )
      } catch (genError) {
        log.warn({ error: genError }, 'AI generation failed, checking for stale cache')

        // If generation fails, try to return whatever we have in cache, even if it was considered "expired"
        if (cachedSnapshot) {
          if (debug) {
            cachedSnapshot.insights.actionItems.push(
              '[WARNING] Fresh generation failed, using stale cache. Reason: ' +
                (genError instanceof Error ? genError.message : 'Unknown')
            )
          }
          res.status(200).json({
            data: cachedSnapshot.insights,
            cached: true,
            stale: true,
            expiresAt: cachedSnapshot.expiresAt,
            warning: 'Using stale insights due to AI service unavailability',
          })
          return
        }

        // If no cache at all, throw the error to be caught by the outer catch
        throw genError
      }

      if (debug) {
        insights.actionItems.push(
          '[DEBUG] Freshly generated - manual refresh or cache miss'
        )
      }

      res.status(200).json({
        data: insights,
        cached: false,
      })
    } catch (error) {
      log.error({ error }, 'Error fetching analytics insights')
      res.status(500).json({
        error: 'Failed to generate insights',
        message: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * GET /v1/analytics/insights/:range/summary
   * Returns brief summary suitable for dashboard
   * Query params: ?refresh=1
   */
  async getInsightsSummary(req: Request, res: Response): Promise<void> {
    const userId = req.headers['x-user-id'] as string
    const range = (req.params.range as AnalyticsRange) || '7days'
    const refresh = req.query.refresh === '1'
    const _plan = (req.query.plan as UserPlan) || 'free'

    if (!userId) {
      res.status(401).json({ error: 'User ID required' })
      return
    }

    const period: '7days' | '30days' = range === '7days' ? '7days' : '30days'

    // Check cache first
    const cachedSnapshot = await this.insightsRepository.getCachedSnapshot(
      userId,
      period
    )

    try {
      if (
        cachedSnapshot &&
        !refresh &&
        !this.insightsRepository.shouldRefresh(cachedSnapshot, _plan)
      ) {
        const summary = this.insightsService.summarizeInsights(
          cachedSnapshot.insights
        )
        res.status(200).json({
          data: summary,
          confidence: cachedSnapshot.insights.confidence,
          cached: true,
        })
        return
      }

      // Collect metrics
      const metrics = await this.metricsService.collectOverview(userId, range)

      let insights
      try {
        // Generate insights
        insights = await this.insightsService.generateInsights(
          userId,
          metrics,
          period
        )

        // Cache for dashboard
        const ttlMinutes = _plan === 'free' ? 1440 : 60
        await this.insightsRepository.saveSnapshot(
          userId,
          insights,
          _plan,
          ttlMinutes
        )
      } catch (genError) {
        log.warn({ error: genError }, 'AI summary generation failed, checking for stale cache')

        if (cachedSnapshot) {
          const summary = this.insightsService.summarizeInsights(
            cachedSnapshot.insights
          )
          res.status(200).json({
            data: summary,
            confidence: cachedSnapshot.insights.confidence,
            cached: true,
            stale: true,
            warning: 'Using stale summary due to AI service unavailability',
          })
          return
        }

        throw genError
      }

      // Summarize for dashboard
      const summary = this.insightsService.summarizeInsights(insights)

      res.status(200).json({
        data: summary,
        confidence: insights.confidence,
        cached: false,
      })
    } catch (error) {
      log.error({ error }, 'Error fetching insights summary')
      res.status(500).json({
        error: 'Failed to generate insights summary',
        message: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }
}
