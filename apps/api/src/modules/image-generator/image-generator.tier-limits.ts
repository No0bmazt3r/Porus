import type { Quality } from './image-generator.types.js'

export type UserPlan = 'free' | 'pro' | 'enterprise'

export interface TierLimits {
  monthlyCredits: number
  signupCredits: number
  maxCountPerGeneration: number
  allowedQualities: Quality[]
  allowImageToImage: boolean
  historyRetentionDays: number
}

export const TIER_LIMITS: Record<UserPlan, TierLimits> = {
  free: {
    monthlyCredits: 10,
    signupCredits: 5,
    maxCountPerGeneration: 1,
    allowedQualities: ['standard'],
    allowImageToImage: false,
    historyRetentionDays: 30,
  },
  pro: {
    monthlyCredits: 100,
    signupCredits: 50,
    maxCountPerGeneration: 4,
    allowedQualities: ['standard', 'high'],
    allowImageToImage: true,
    historyRetentionDays: 365,
  },
  enterprise: {
    monthlyCredits: 500,
    signupCredits: 200,
    maxCountPerGeneration: 4,
    allowedQualities: ['standard', 'high', 'ultra'],
    allowImageToImage: true,
    historyRetentionDays: 99999,
  },
}
