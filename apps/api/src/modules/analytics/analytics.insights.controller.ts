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
   * Query params: ?plan=free|pro|business&refresh=1&debug=1
   */
  async getInsights(req: Request, res: Response): Promise<void> {
    try {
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
      const period: '7days' | '30days' = range === '7days' || range === 'monthly' ? '7days' : '30days'

      // Check cache
      const cachedSnapshot = await this.insightsRepository.getCachedSnapshot(userId, period)
      
      // Return cached if exists and not forcing refresh
      if (cachedSnapshot && !refresh && !this.insightsRepository.shouldRefresh(cachedSnapshot, _plan)) {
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

      // Generate fresh insights
      const insights = await this.insightsService.generateInsights(userId, metrics, period)

      // Cache with appropriate TTL
      const ttlMinutes =
        _plan === 'pro' || _plan === 'business'
          ? 60 // 1 hour for paid plans
          : 1440 // 24 hours for free plan (effectively persistent until manual refresh)
      
      await this.insightsRepository.saveSnapshot(userId, insights, _plan, ttlMinutes)

      if (debug) {
        insights.actionItems.push('[DEBUG] Freshly generated - manual refresh or cache miss')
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
   * Query params: ?refresh=1
   */
  async getInsightsSummary(req: Request, res: Response): Promise<void> {
    try {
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
      const cachedSnapshot = await this.insightsRepository.getCachedSnapshot(userId, period)
      
      if (cachedSnapshot && !refresh && !this.insightsRepository.shouldRefresh(cachedSnapshot, _plan)) {
        const summary = this.insightsService.summarizeInsights(cachedSnapshot.insights)
        res.status(200).json({
          data: summary,
          confidence: cachedSnapshot.insights.confidence,
          cached: true,
        })
        return
      }

      // Collect metrics
      const metrics = await this.metricsService.collectOverview(userId, range)

      // Generate insights
      const insights = await this.insightsService.generateInsights(userId, metrics, period)

      // Cache for dashboard
      const ttlMinutes = _plan === 'free' ? 1440 : 60
      await this.insightsRepository.saveSnapshot(userId, insights, _plan, ttlMinutes)

      // Summarize for dashboard
      const summary = this.insightsService.summarizeInsights(insights)

      res.status(200).json({
        data: summary,
        confidence: insights.confidence,
        cached: false,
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
