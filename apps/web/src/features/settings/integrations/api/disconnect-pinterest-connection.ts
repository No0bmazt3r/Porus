import { apiClient } from '@/lib/api-client'

export async function disconnectPinterestConnection(pinterestUserId: string) {
  const response = await apiClient.delete(
    `/v1/integrations/pinterest/connections/${encodeURIComponent(pinterestUserId)}`
  )
  return response.data
}
