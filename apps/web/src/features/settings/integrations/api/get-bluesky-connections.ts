import { z } from 'zod'
import { apiClient } from '@/lib/api-client'

const blueskyConnectionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  bskyDid: z.string(),
  handle: z.string().nullable(),
  followersCount: z.number().nullable(),
  isPrimary: z.boolean(),
  status: z.enum(['CONNECTED', 'DISCONNECTED', 'TOKEN_EXPIRED', 'REFRESH_FAILED']),
  connectedAt: z.string(),
  updatedAt: z.string(),
})

const blueskyConnectionsResponseSchema = z.object({
  data: z.array(blueskyConnectionSchema),
})

export type BlueskyConnection = z.infer<typeof blueskyConnectionSchema>

export async function getBlueskyConnections() {
  const response = await apiClient.get('/v1/integrations/bluesky/connections')
  return blueskyConnectionsResponseSchema.parse(response.data)
}
