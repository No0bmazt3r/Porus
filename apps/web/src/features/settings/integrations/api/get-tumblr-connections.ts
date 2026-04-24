import { z } from 'zod'
import { apiClient } from '@/lib/api-client'

const tumblrConnectionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  tumblrUserName: z.string(),
  primaryBlogName: z.string().nullable(),
  blogNames: z.unknown().nullable(),
  isPrimary: z.boolean(),
  status: z.enum(['CONNECTED', 'DISCONNECTED', 'TOKEN_EXPIRED', 'REFRESH_FAILED']),
  connectedAt: z.string(),
  updatedAt: z.string(),
})

const tumblrConnectionsResponseSchema = z.object({
  data: z.array(tumblrConnectionSchema),
})

export type TumblrConnection = z.infer<typeof tumblrConnectionSchema>

export async function getTumblrConnections() {
  const response = await apiClient.get('/v1/integrations/tumblr/connections')
  return tumblrConnectionsResponseSchema.parse(response.data)
}
