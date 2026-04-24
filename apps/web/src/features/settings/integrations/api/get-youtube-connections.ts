import { z } from 'zod'
import { apiClient } from '@/lib/api-client'

const youtubeConnectionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  youtubeChannelId: z.string(),
  channelTitle: z.string().nullable(),
  channelHandle: z.string().nullable(),
  subscriberCount: z.number().nullable(),
  viewCount: z.string().nullable(),
  videoCount: z.number().nullable(),
  isPrimary: z.boolean(),
  status: z.enum(['CONNECTED', 'DISCONNECTED', 'TOKEN_EXPIRED', 'REFRESH_FAILED']),
  connectedAt: z.string(),
  updatedAt: z.string(),
})

const youtubeConnectionsResponseSchema = z.object({
  data: z.array(youtubeConnectionSchema),
})

export type YoutubeConnection = z.infer<typeof youtubeConnectionSchema>

export async function getYoutubeConnections() {
  const response = await apiClient.get('/v1/integrations/youtube/connections')
  return youtubeConnectionsResponseSchema.parse(response.data)
}
