import { z } from 'zod'
import { getApiBaseUrl } from './get-integrations-catalog'

const instagramConnectionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  igUserId: z.string(),
  pageId: z.string(),
  pageName: z.string().nullable(),
  username: z.string().nullable(),
  name: z.string().nullable(),
  followersCount: z.number().nullable(),
  isPrimary: z.boolean(),
  status: z.enum(['CONNECTED', 'DISCONNECTED', 'TOKEN_EXPIRED']),
  connectedAt: z.string(),
  updatedAt: z.string(),
  reconnectUrl: z.string(),
})

const instagramConnectionsResponseSchema = z.object({
  data: z.array(instagramConnectionSchema),
})

export type InstagramConnection = z.infer<typeof instagramConnectionSchema>

export async function getInstagramConnections(userId: string) {
  const apiBaseUrl = getApiBaseUrl()
  const url = new URL(`${apiBaseUrl}/v1/integrations/instagram/connections`)
  url.searchParams.set('userId', userId)

  const response = await fetch(url.toString())

  if (!response.ok) {
    throw new Error('Failed to fetch Instagram connections')
  }

  const payload = await response.json()
  return instagramConnectionsResponseSchema.parse(payload)
}
