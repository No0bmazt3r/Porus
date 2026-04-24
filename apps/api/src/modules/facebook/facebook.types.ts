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
  pageId: z.string().min(1).optional(),
  message: z.string().min(1).max(63206),
  link: z.string().url().optional(),
})

export const postImageSchema = z.object({
  userId: z.string().min(1),
  pageId: z.string().min(1).optional(),
  message: z.string().max(63206).optional(),
  imageUrl: z.string().url(),
})

export const profileQuerySchema = z.object({
  userId: z.string().min(1),
  pageId: z.string().min(1).optional(),
})

export type PostTextInput = z.infer<typeof postTextSchema>
export type PostImageInput = z.infer<typeof postImageSchema>

export type FacebookOauthState = {
  userId: string
  nonce: string
  redirectTo?: string
}

export type FacebookPage = {
  id: string
  name: string
  access_token: string
  category?: string
  tasks?: string[]
  followers_count?: number
}
