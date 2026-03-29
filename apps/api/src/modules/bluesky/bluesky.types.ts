import { z } from 'zod'

export const connectBodySchema = z.object({
  userId: z.string().min(1),
  identifier: z.string().min(1), // handle (e.g. alice.bsky.social) or DID
  appPassword: z.string().min(1),
})

export const listConnectionsQuerySchema = z.object({
  userId: z.string().min(1),
})

export const refreshBodySchema = z.object({
  userId: z.string().min(1),
  bskyDid: z.string().min(1).optional(),
})

export const disconnectSchema = z.object({
  userId: z.string().min(1),
  bskyDid: z.string().min(1),
})

export const setPrimarySchema = z.object({
  userId: z.string().min(1),
  bskyDid: z.string().min(1),
})

export const postTextSchema = z.object({
  userId: z.string().min(1),
  bskyDid: z.string().min(1).optional(),
  text: z.string().min(1).max(300),
})

export const postImageSchema = z.object({
  userId: z.string().min(1),
  bskyDid: z.string().min(1).optional(),
  imageUrl: z.string().url(),
  mimeType: z.string().default('image/jpeg'),
  caption: z.string().max(300).default(''),
  altText: z.string().max(1000).default(''),
})

export const profileQuerySchema = z.object({
  userId: z.string().min(1),
  bskyDid: z.string().min(1).optional(),
})

export type ConnectInput = z.infer<typeof connectBodySchema>
export type PostTextInput = z.infer<typeof postTextSchema>
export type PostImageInput = z.infer<typeof postImageSchema>
