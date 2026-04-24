import { apiClient } from '@/lib/api-client'

export async function setPrimaryFacebookConnection(pageId: string) {
  const response = await apiClient.post(
    `/v1/integrations/facebook/connections/${encodeURIComponent(pageId)}/primary`
  )
  return response.data
}
