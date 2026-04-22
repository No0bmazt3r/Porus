import { z } from 'zod'
import { apiClient } from '@/lib/api-client'

const mastodonConnectionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  mastodonAccountId: z.string(),
  instanceUrl: z.string(),
  username: z.string().nullable(),
  displayName: z.string().nullable(),
  followersCount: z.number().nullable(),
  isPrimary: z.boolean(),
  status: z.enum(['CONNECTED', 'DISCONNECTED', 'TOKEN_EXPIRED', 'REFRESH_FAILED']),
  connectedAt: z.string(),
  updatedAt: z.string(),
})

const mastodonConnectionsResponseSchema = z.object({
  data: z.array(mastodonConnectionSchema),
})

export type MastodonConnection = z.infer<typeof mastodonConnectionSchema>

export async function getMastodonConnections() {
  const response = await apiClient.get('/v1/integrations/mastodon/connections')
  return mastodonConnectionsResponseSchema.parse(response.data)
}
