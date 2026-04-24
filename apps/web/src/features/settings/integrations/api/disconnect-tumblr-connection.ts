import { apiClient } from '@/lib/api-client'

export async function disconnectTumblrConnection(tumblrUserName: string) {
  const response = await apiClient.delete(
    `/v1/integrations/tumblr/connections/${encodeURIComponent(tumblrUserName)}`
  )
  return response.data
}
