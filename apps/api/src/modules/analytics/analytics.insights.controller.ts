import { Request, Response } from 'express'
import type { PrismaClient } from '@prisma/client'
import { AnalyticsInsightsService } from './analytics.insights.service.js'
import { AnalyticsInsightsRepository } from './analytics.insights.repository.js'
import { AnalyticsMetricsService } from './analytics.metrics.service.js'
import type { AnalyticsRange } from './analytics.types.js'
import type { UserPlan } from './analytics.insights.types.js'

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
   * Query params: ?plan=free|pro|business
   */
  async getInsights(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.headers['x-user-id'] as string
      const range = (req.params.range as AnalyticsRange) || '7days'
      const _plan = (req.query.plan as UserPlan) || 'free'
      const debug = req.query.debug === '1'

      if (!userId) {
        res.status(401).json({ error: 'User ID required' })
        return
      }

      // Determine insights period
      const period: '7days' | '30days' = range === '7days' || range === 'monthly' ? '7days' : '30days'

      // Check cache (only for paid plans)
      let cachedSnapshot = null
      if (_plan !== 'free') {
        cachedSnapshot = await this.insightsRepository.getCachedSnapshot(userId, period)
        if (cachedSnapshot && !this.insightsRepository.shouldRefresh(cachedSnapshot, _plan)) {
          if (debug) {
            cachedSnapshot.insights.actionItems.push(
              '[DEBUG] Served from cache - refresh not needed'
            )
          }
          res.status(200).json({
            data: cachedSnapshot.insights,
            cached: true,
            expiresAt: cachedSnapshot.expiresAt,
          })
          return
        }
      }

      // Collect current metrics
      const metrics = await this.metricsService.collectOverview(userId, range)

      // Generate fresh insights
      const insights = await this.insightsService.generateInsights(userId, metrics, period)

      // Cache if paid plan
      if (_plan !== 'free') {
        const ttlMinutes =
          _plan === 'pro' || _plan === 'business'
            ? 60 // 1 hour for paid plans
            : 0 // on-demand for free
        await this.insightsRepository.saveSnapshot(userId, insights, _plan, ttlMinutes)
      }

      if (debug) {
        insights.actionItems.push('[DEBUG] Freshly generated - no cache used')
      }

      res.status(200).json({
        data: insights,
        cached: false,
      })
    } catch (error) {
      console.error('Error fetching analytics insights:', error)
      res.status(500).json({
        error: 'Failed to generate insights',
        message: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }

  /**
   * GET /v1/analytics/insights/:range/summary
   * Returns brief summary suitable for dashboard
   */
  async getInsightsSummary(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.headers['x-user-id'] as string
      const range = (req.params.range as AnalyticsRange) || '7days'
      void req.query.plan // Accept plan param but not required for summary

      if (!userId) {
        res.status(401).json({ error: 'User ID required' })
        return
      }

      // Collect metrics
      const metrics = await this.metricsService.collectOverview(userId, range)

      // Generate insights
      const period = range === '7days' ? '7days' : '30days'
      const insights = await this.insightsService.generateInsights(userId, metrics, period)

      // Summarize for dashboard
      const summary = this.insightsService.summarizeInsights(insights)

      res.status(200).json({
        data: summary,
        confidence: insights.confidence,
      })
    } catch (error) {
      console.error('Error fetching insights summary:', error)
      res.status(500).json({
        error: 'Failed to generate insights summary',
        message: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  }
}
