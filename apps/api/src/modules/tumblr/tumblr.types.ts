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
  tumblrUserName: z.string().min(1).optional(),
  blogName: z.string().min(1),
  title: z.string().max(512).optional(),
  body: z.string().min(1).max(10000),
  tags: z.array(z.string()).optional(),
})

export const postImageSchema = z.object({
  userId: z.string().min(1),
  tumblrUserName: z.string().min(1).optional(),
  blogName: z.string().min(1),
  imageUrl: z.string().url(),
  caption: z.string().max(10000).optional(),
  tags: z.array(z.string()).optional(),
})

export const profileQuerySchema = z.object({
  userId: z.string().min(1),
  tumblrUserName: z.string().min(1).optional(),
})

export type PostTextInput = z.infer<typeof postTextSchema>
export type PostImageInput = z.infer<typeof postImageSchema>

export type TumblrOauthState = {
  userId: string
  nonce: string
  redirectTo?: string
}

export type TumblrUserInfo = {
  name: string
  likes: number
  following: number
  default_post_format: string
  blogs: Array<{
    name: string
    url: string
    title: string
    primary: boolean
    followers: number
    posts: number
  }>
}
