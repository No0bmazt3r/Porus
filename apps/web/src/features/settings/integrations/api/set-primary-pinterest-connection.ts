import { apiClient } from '@/lib/api-client'

export async function setPrimaryPinterestConnection(pinterestUserId: string) {
  const response = await apiClient.post(
    `/v1/integrations/pinterest/connections/${encodeURIComponent(pinterestUserId)}/primary`
  )
  return response.data
}
