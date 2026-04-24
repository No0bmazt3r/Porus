import { apiClient } from '@/lib/api-client'

export async function disconnectYoutubeConnection(youtubeChannelId: string) {
  const response = await apiClient.delete(
    `/v1/integrations/youtube/connections/${encodeURIComponent(youtubeChannelId)}`
  )
  return response.data
}
