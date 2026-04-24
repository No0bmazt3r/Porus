import { apiClient } from '@/lib/api-client'

export async function setPrimaryYoutubeConnection(youtubeChannelId: string) {
  const response = await apiClient.post(
    `/v1/integrations/youtube/connections/${encodeURIComponent(youtubeChannelId)}/primary`
  )
  return response.data
}
