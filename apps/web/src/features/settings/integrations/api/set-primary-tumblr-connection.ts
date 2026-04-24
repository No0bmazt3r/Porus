import { apiClient } from '@/lib/api-client'

export async function setPrimaryTumblrConnection(tumblrUserName: string) {
  const response = await apiClient.post(
    `/v1/integrations/tumblr/connections/${encodeURIComponent(tumblrUserName)}/primary`
  )
  return response.data
}
