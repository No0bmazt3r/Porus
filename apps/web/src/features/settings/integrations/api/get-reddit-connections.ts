import { z } from 'zod'
import { apiClient } from '@/lib/api-client'

const redditConnectionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  redditUsername: z.string(),
  linkKarma: z.number().nullable(),
  commentKarma: z.number().nullable(),
  isPrimary: z.boolean(),
  status: z.enum(['CONNECTED', 'DISCONNECTED', 'TOKEN_EXPIRED', 'REFRESH_FAILED']),
  connectedAt: z.string(),
  updatedAt: z.string(),
})

const redditConnectionsResponseSchema = z.object({
  data: z.array(redditConnectionSchema),
})

export type RedditConnection = z.infer<typeof redditConnectionSchema>

export async function getRedditConnections() {
  const response = await apiClient.get('/v1/integrations/reddit/connections')
  return redditConnectionsResponseSchema.parse(response.data)
}
