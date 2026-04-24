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

export const postImageSchema = z.object({
  userId: z.string().min(1),
  pinterestUserId: z.string().min(1).optional(),
  boardId: z.string().min(1),
  title: z.string().max(100).optional(),
  description: z.string().max(800).optional(),
  imageUrl: z.string().url(),
  link: z.string().url().optional(),
})

export const profileQuerySchema = z.object({
  userId: z.string().min(1),
  pinterestUserId: z.string().min(1).optional(),
})

export type PostImageInput = z.infer<typeof postImageSchema>

export type PinterestOauthState = {
  userId: string
  nonce: string
  redirectTo?: string
}

export type PinterestUserAccount = {
  username: string
  id: string
  account_type: string
  follower_count?: number
  following_count?: number
}

export type PinterestPin = {
  id: string
  link?: string
  title?: string
  description?: string
  board_id?: string
}
