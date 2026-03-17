import { z } from 'zod'

export const oauthStateSchema = z.object({
  userId: z.string().min(1),
  nonce: z.string().min(1),
  redirectTo: z.string().optional(),
})

export const postImageSchema = z.object({
  userId: z.string().min(1),
  igUserId: z.string().min(1).optional(),
  imageUrl: z.string().url(),
  caption: z.string().max(2200),
  locationId: z.string().optional(),
})

export const postVideoSchema = z.object({
  userId: z.string().min(1),
  igUserId: z.string().min(1).optional(),
  videoUrl: z.string().url(),
  caption: z.string().max(2200),
  mediaType: z.enum(['VIDEO', 'REELS']).default('VIDEO'),
  thumbOffset: z.number().int().nonnegative().optional(),
  shareToFeed: z.boolean().optional(),
})

export const carouselItemSchema = z.object({
  type: z.enum(['IMAGE', 'VIDEO']),
  url: z.string().url(),
})

export const postCarouselSchema = z.object({
  userId: z.string().min(1),
  igUserId: z.string().min(1).optional(),
  caption: z.string().max(2200),
  items: z.array(carouselItemSchema).min(2).max(10),
})

export const schedulePostSchema = z
  .object({
    userId: z.string().min(1),
    igUserId: z.string().min(1).optional(),
    imageUrl: z.string().url().optional(),
    videoUrl: z.string().url().optional(),
    caption: z.string().max(2200),
    mediaType: z.enum(['IMAGE', 'VIDEO', 'REELS']).default('IMAGE'),
    scheduledAt: z.string().datetime(),
  })
  .refine((data) => data.imageUrl ?? data.videoUrl, {
    message: 'At least one of imageUrl or videoUrl is required',
    path: ['imageUrl'],
  })

export const accountInsightsQuerySchema = z.object({
  period: z.enum(['day', 'week', 'days_28', 'month', 'lifetime']).default('day'),
  since: z.string().datetime().optional(),
  until: z.string().datetime().optional(),
})

export const refreshTokenSchema = z.object({
  userId: z.string().min(1),
  igUserId: z.string().min(1).optional(),
})

export type OauthState = z.infer<typeof oauthStateSchema>
export type PostImageInput = z.infer<typeof postImageSchema>
export type PostVideoInput = z.infer<typeof postVideoSchema>
export type PostCarouselInput = z.infer<typeof postCarouselSchema>
export type SchedulePostInput = z.infer<typeof schedulePostSchema>
