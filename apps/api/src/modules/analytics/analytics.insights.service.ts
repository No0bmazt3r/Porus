import { GoogleGenerativeAI } from '@google/generative-ai'
import { env } from '../../shared/env.js'
import { logger } from '../../shared/logger.js'
import type { AnalyticsOverviewMetrics } from './analytics.types.js'
import type { AIInsights, InsightsPeriod } from './analytics.insights.types.js'

const log = logger.child({ module: 'analytics-insights-service' })

export class AnalyticsInsightsService {
  private genAI: GoogleGenerativeAI | null = null
  private model: string = ''

  constructor() {
    if (env.GEMINI_INSIGHTS_API_KEY) {
      this.genAI = new GoogleGenerativeAI(env.GEMINI_INSIGHTS_API_KEY)
      this.model = env.GEMINI_INSIGHTS_MODEL
    }
  }

  async generateInsights(
    userId: string,
    metrics: AnalyticsOverviewMetrics,
    period: InsightsPeriod
  ): Promise<AIInsights> {
    if (!this.genAI) {
      throw new Error('AI Insights API not configured. Set GEMINI_INSIGHTS_API_KEY.')
    }

    const model = this.genAI.getGenerativeModel({ model: this.model })

    // Prepare analytics context for the prompt
    const analyticsContext = {
      period,
      totalEngagement: metrics.totalComments + metrics.totalLikes,
      totalImpressions: metrics.totalImpressions,
      totalReach: metrics.totalImpressions, // Using impressions as reach proxy
      averageEngagementRate: metrics.engagementRate,
      totalFollowers: metrics.totalFollowers,
      followersGrowth: metrics.followersGrowth,
      scheduledPosts: metrics.scheduledPosts,
      topPlatforms: ['Instagram'], // Extend as needed
    }

    const prompt = `Based on the following Instagram analytics data, provide strategic AI insights and recommendations formatted as JSON:

Analytics Data:
${JSON.stringify(analyticsContext, null, 2)}

Please analyze this data and provide:
1. Content recommendations (best performing types: image/video/carousel/reel)
2. Optimal posting times (specific day and hour with highest engagement)
3. Trending topics the audience engages with
4. Weekly engagement summary
5. Prioritized action items

Return ONLY valid JSON in this exact format (no markdown, no code blocks):
{
  "contentRecommendations": [
    {
      "type": "video",
      "reason": "explanation",
      "engagementBoost": 23,
      "confidence": 85
    }
  ],
  "optimalPostingTimes": [
    {
      "dayOfWeek": "Friday",
      "hour": 20,
      "audience": "description",
      "engagementScore": 85
    }
  ],
  "topicTrends": [
    {
      "topic": "topic name",
      "momentum": 75,
      "relatedHashtags": ["#tag1", "#tag2"],
      "engagementPotential": 80
    }
  ],
  "engagementSummary": {
    "week": "2026-W12",
    "totalEngagement": 1200,
    "topPerformingContent": {
      "id": "post_id",
      "type": "video",
      "engagementScore": 92,
      "caption": "caption preview"
    },
    "dayWithMostEngagement": "Friday",
    "contentTypeBreakdown": [
      {
        "type": "video",
        "count": 5,
        "avgEngagement": 85
      }
    ]
  },
  "actionItems": [
    "Post more carousel content on Fridays to maximize reach",
    "Videos get 23% more engagement than images",
    "Schedule posts at 8:00 PM for peak audience activity"
  ],
  "confidence": 82
}`

    try {
      const result = await model.generateContent(prompt)
      const responseText = result.response.text()

      // Parse the JSON response
      let parsedInsights: Partial<AIInsights>

      try {
        // Remove markdown code blocks if present
        const cleanedText = responseText
          .replace(/```json\n?/g, '')
          .replace(/```\n?/g, '')
          .trim()
        parsedInsights = JSON.parse(cleanedText)
      } catch {
        log.error({ responseText }, 'Failed to parse insights JSON')
        throw new Error('Invalid insights format from AI model')
      }

      // Construct the full insights object
      const insights: AIInsights = {
        userId,
        generatedAt: new Date().toISOString(),
        period,
        contentRecommendations: parsedInsights.contentRecommendations ?? [],
        optimalPostingTimes: parsedInsights.optimalPostingTimes ?? [],
        topicTrends: parsedInsights.topicTrends ?? [],
        engagementSummary: parsedInsights.engagementSummary ?? {
          week: `2026-W${Math.ceil(new Date().getDate() / 7)}`,
          totalEngagement: metrics.totalComments + metrics.totalLikes,
          topPerformingContent: {
            id: 'unknown',
            type: 'image',
            engagementScore: metrics.engagementRate,
            caption: 'Top performing content',
          },
          dayWithMostEngagement: 'Friday',
          contentTypeBreakdown: [],
        },
        actionItems: parsedInsights.actionItems ?? [],
        confidence: parsedInsights.confidence ?? 0,
      }

      return insights
    } catch (error) {
      if (error instanceof Error && error.message.includes('Invalid insights format')) {
        throw error
      }
      log.error({ error }, 'Error generating AI insights')
      // Propagate original error (likely GoogleGenerativeAIFetchError)
      throw error
    }
  }

  /**
   * Generate a brief summary suitable for dashboard display
   */
  summarizeInsights(insights: AIInsights): {
    topRecommendation: string
    bestPostingTime: string
    engagementTrend: string
  } {
    return {
      topRecommendation:
        insights.actionItems[0] ?? 'Continue posting engaging content regularly',
      bestPostingTime:
        insights.optimalPostingTimes[0]
          ? `${insights.optimalPostingTimes[0].dayOfWeek} at ${insights.optimalPostingTimes[0].hour}:00 (${insights.optimalPostingTimes[0].engagementScore}% engagement)`
          : 'Peak times unavailable',
      engagementTrend: `${insights.engagementSummary.contentTypeBreakdown[0]?.type ?? 'content'} content performing best this week`,
    }
  }
}
