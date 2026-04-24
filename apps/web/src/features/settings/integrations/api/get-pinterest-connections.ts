import { z } from 'zod'
import { apiClient } from '@/lib/api-client'

const pinterestConnectionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  pinterestUserId: z.string(),
  pinterestUsername: z.string().nullable(),
  followersCount: z.number().nullable(),
  isPrimary: z.boolean(),
  status: z.enum(['CONNECTED', 'DISCONNECTED', 'TOKEN_EXPIRED', 'REFRESH_FAILED']),
  connectedAt: z.string(),
  updatedAt: z.string(),
})

const pinterestConnectionsResponseSchema = z.object({
  data: z.array(pinterestConnectionSchema),
})

export type PinterestConnection = z.infer<typeof pinterestConnectionSchema>

export async function getPinterestConnections() {
  const response = await apiClient.get('/v1/integrations/pinterest/connections')
  return pinterestConnectionsResponseSchema.parse(response.data)
}
