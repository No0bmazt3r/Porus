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

export const postVideoSchema = z.object({
  userId: z.string().min(1),
  youtubeChannelId: z.string().min(1).optional(),
  title: z.string().min(1).max(100),
  description: z.string().max(5000).optional(),
  tags: z.array(z.string()).optional(),
  videoUrl: z.string().url(),
  privacyStatus: z.enum(['public', 'unlisted', 'private']).default('private'),
})

export const profileQuerySchema = z.object({
  userId: z.string().min(1),
  youtubeChannelId: z.string().min(1).optional(),
})

export type PostVideoInput = z.infer<typeof postVideoSchema>

export type YoutubeOauthState = {
  userId: string
  nonce: string
  redirectTo?: string
}

export type YoutubeChannel = {
  id: string
  snippet: {
    title: string
    customUrl?: string
    thumbnails?: { default?: { url: string }; medium?: { url: string } }
  }
  statistics?: {
    viewCount?: string
    subscriberCount?: string
    videoCount?: string
  }
}
