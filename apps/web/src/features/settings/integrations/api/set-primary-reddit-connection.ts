import { apiClient } from '@/lib/api-client'

export async function setPrimaryRedditConnection(redditUsername: string) {
  const response = await apiClient.post(
    `/v1/integrations/reddit/connections/${encodeURIComponent(redditUsername)}/primary`
  )
  return response.data
}
