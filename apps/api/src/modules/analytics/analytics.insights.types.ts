/**
 * AI-generated insights and recommendations based on analytics data
 */

export interface ContentRecommendation {
  type: 'image' | 'video' | 'carousel' | 'reel'
  reason: string
  engagementBoost: number // percentage increase expected
  confidence: number // 0-100
}

export interface OptimalPostingTime {
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'
  hour: number // 0-23
  audience: string
  engagementScore: number // 0-100
}

export interface TopicTrend {
  topic: string
  momentum: number // trending score
  relatedHashtags: string[]
  engagementPotential: number // 0-100
}

export interface EngagementSummary {
  week: string // ISO week identifier
  totalEngagement: number
  topPerformingContent: {
    id: string
    type: 'image' | 'video' | 'carousel'
    engagementScore: number
    caption: string
  }
  dayWithMostEngagement: string
  contentTypeBreakdown: {
    type: 'image' | 'video' | 'carousel' | 'reel'
    count: number
    avgEngagement: number
  }[]
}

export interface AIInsights {
  userId: string
  generatedAt: string // ISO timestamp
  period: '7days' | '30days' // analysis period
  contentRecommendations: ContentRecommendation[]
  optimalPostingTimes: OptimalPostingTime[]
  topicTrends: TopicTrend[]
  engagementSummary: EngagementSummary
  actionItems: string[] // prioritized recommendations
  confidence: number // overall confidence in insights (0-100)
}

export interface AIInsightSnapshot {
  id: string
  userId: string
  insights: AIInsights
  plan: 'free' | 'pro' | 'business' // user plan tier
  generatedAt: string // ISO timestamp
  expiresAt: string // ISO timestamp
  createdAt: string
  updatedAt: string
}

export type InsightsPeriod = '7days' | '30days'
export type UserPlan = 'free' | 'pro' | 'business'
