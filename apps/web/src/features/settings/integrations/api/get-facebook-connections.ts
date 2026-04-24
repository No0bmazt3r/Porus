import { z } from 'zod'
import { apiClient } from '@/lib/api-client'

const facebookConnectionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  pageId: z.string(),
  pageName: z.string().nullable(),
  followersCount: z.number().nullable(),
  isPrimary: z.boolean(),
  status: z.enum(['CONNECTED', 'DISCONNECTED', 'TOKEN_EXPIRED', 'REFRESH_FAILED']),
  connectedAt: z.string(),
  updatedAt: z.string(),
})

const facebookConnectionsResponseSchema = z.object({
  data: z.array(facebookConnectionSchema),
})

export type FacebookConnection = z.infer<typeof facebookConnectionSchema>

export async function getFacebookConnections() {
  const response = await apiClient.get('/v1/integrations/facebook/connections')
  return facebookConnectionsResponseSchema.parse(response.data)
}
