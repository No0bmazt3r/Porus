import { apiClient } from '@/lib/api-client'

export async function disconnectMastodonConnection(mastodonAccountId: string, instanceUrl: string) {
  const response = await apiClient.delete(
    `/v1/integrations/mastodon/connections/${encodeURIComponent(mastodonAccountId)}`,
    { params: { instanceUrl } }
  )
  return response.data
}
