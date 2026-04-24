import { apiClient } from '@/lib/api-client'

export async function disconnectFacebookConnection(pageId: string) {
  const response = await apiClient.delete(
    `/v1/integrations/facebook/connections/${encodeURIComponent(pageId)}`
  )
  return response.data
}
