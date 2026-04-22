import { apiClient } from '@/lib/api-client'

export async function disconnectBlueskyConnection(bskyDid: string) {
  const response = await apiClient.delete(
    `/v1/integrations/bluesky/connections/${encodeURIComponent(bskyDid)}`
  )
  return response.data
}
