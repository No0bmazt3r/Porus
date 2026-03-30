import { apiClient } from '@/lib/api-client'

export async function setPrimaryMastodonConnection(mastodonAccountId: string, instanceUrl: string) {
  const response = await apiClient.post(
    `/v1/integrations/mastodon/connections/${encodeURIComponent(mastodonAccountId)}/primary`,
    { instanceUrl }
  )
  return response.data
}
