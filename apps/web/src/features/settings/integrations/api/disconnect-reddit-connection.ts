import { apiClient } from '@/lib/api-client'

export async function disconnectRedditConnection(redditUsername: string) {
  const response = await apiClient.delete(
    `/v1/integrations/reddit/connections/${encodeURIComponent(redditUsername)}`
  )
  return response.data
}
