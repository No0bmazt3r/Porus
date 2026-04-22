import { z } from 'zod'

export const authUrlQuerySchema = z.object({
  userId: z.string().min(1),
  redirectTo: z.string().optional(),
})

export const callbackQuerySchema = z.object({
  code: z.string().optional(),
  state: z.string().optional(),
  error: z.string().optional(),
  error_description: z.string().optional(),
})

export const postTextSchema = z.object({
  userId: z.string().min(1),
  redditUsername: z.string().min(1).optional(),
  subreddit: z.string().min(1),
  title: z.string().min(1).max(300),
  text: z.string().max(40000).default(''),
})

export const postLinkSchema = z.object({
  userId: z.string().min(1),
  redditUsername: z.string().min(1).optional(),
  subreddit: z.string().min(1),
  title: z.string().min(1).max(300),
  url: z.string().url(),
})

export const postImageSchema = z.object({
  userId: z.string().min(1),
  redditUsername: z.string().min(1).optional(),
  subreddit: z.string().min(1),
  title: z.string().min(1).max(300),
  imageUrl: z.string().url(),
  caption: z.string().max(40000).default(''),
})

export const profileQuerySchema = z.object({
  userId: z.string().min(1),
  redditUsername: z.string().min(1).optional(),
})

export type PostTextInput = z.infer<typeof postTextSchema>
export type PostLinkInput = z.infer<typeof postLinkSchema>
export type PostImageInput = z.infer<typeof postImageSchema>

export type RedditOauthState = {
  userId: string
  redirectTo?: string
  nonce: string
}
