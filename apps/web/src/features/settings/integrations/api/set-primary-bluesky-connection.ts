import { apiClient } from '@/lib/api-client'

export async function setPrimaryBlueskyConnection(bskyDid: string) {
  const response = await apiClient.post(
    `/v1/integrations/bluesky/connections/${encodeURIComponent(bskyDid)}/primary`
  )
  return response.data
}
