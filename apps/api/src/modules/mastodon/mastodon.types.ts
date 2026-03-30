import { z } from 'zod'

export const authUrlQuerySchema = z.object({
  userId: z.string().min(1),
  instanceUrl: z.string().min(1),
  redirectTo: z.string().optional(),
})

export const callbackQuerySchema = z.object({
  code: z.string().optional(),
  state: z.string().optional(),
  error: z.string().optional(),
  error_description: z.string().optional(),
})

export const listConnectionsQuerySchema = z.object({
  userId: z.string().min(1),
})

export const disconnectSchema = z.object({
  userId: z.string().min(1),
  mastodonAccountId: z.string().min(1),
  instanceUrl: z.string().min(1),
})

export const setPrimarySchema = z.object({
  userId: z.string().min(1),
  mastodonAccountId: z.string().min(1),
  instanceUrl: z.string().min(1),
})

export const postTextSchema = z.object({
  userId: z.string().min(1),
  mastodonAccountId: z.string().min(1).optional(),
  text: z.string().min(1).max(500),
})

export const postImageSchema = z.object({
  userId: z.string().min(1),
  mastodonAccountId: z.string().min(1).optional(),
  imageUrl: z.string().url(),
  mimeType: z.string().default('image/jpeg'),
  caption: z.string().max(500).default(''),
  altText: z.string().max(1500).default(''),
})

export const profileQuerySchema = z.object({
  userId: z.string().min(1),
  mastodonAccountId: z.string().min(1).optional(),
})

export type AuthUrlQuery = z.infer<typeof authUrlQuerySchema>
export type PostTextInput = z.infer<typeof postTextSchema>
export type PostImageInput = z.infer<typeof postImageSchema>

export type MastodonOauthState = {
  userId: string
  instanceUrl: string
  redirectTo?: string
  nonce: string
}
