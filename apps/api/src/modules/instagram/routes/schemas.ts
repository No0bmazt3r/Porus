import { z } from 'zod'
import {
  accountInsightsQuerySchema,
  postCarouselSchema,
  postImageSchema,
  postVideoSchema,
  refreshTokenSchema,
  schedulePostSchema,
} from '../instagram.types.js'

export const authUrlQuerySchema = z.object({
  userId: z.string().min(1),
  redirectTo: z.string().optional(),
})

// Meta sends error callbacks without code/state, so everything is optional.
export const callbackQuerySchema = z.object({
  code: z.string().optional(),
  state: z.string().optional(),
  error: z.string().optional(),
  error_description: z.string().optional(),
})

export const listConnectionsQuerySchema = z.object({
  userId: z.string().min(1),
})

export const disconnectConnectionSchema = z.object({
  userId: z.string().min(1),
  igUserId: z.string().min(1),
})

export const setPrimaryConnectionSchema = z.object({
  userId: z.string().min(1),
  igUserId: z.string().min(1),
})

export const lastOauthDebugQuerySchema = z.object({
  userId: z.string().min(1),
})

export const postInsightsQuerySchema = z.object({
  userId: z.string().min(1),
  igUserId: z.string().min(1).optional(),
  mediaType: z.string().optional(),
})

export const followersQuerySchema = z.object({
  userId: z.string().min(1),
  igUserId: z.string().min(1).optional(),
})

export const analyticsQuerySchema = {
  accountInsightsQuerySchema,
  postInsightsQuerySchema,
  followersQuerySchema,
}

export const publishingBodySchema = {
  postImageSchema,
  postVideoSchema,
  postCarouselSchema,
  schedulePostSchema,
}

export const refreshBodySchema = {
  refreshTokenSchema,
}
