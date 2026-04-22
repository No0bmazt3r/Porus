import { apiClient } from '@/lib/api-client'

export async function connectBluesky(identifier: string, appPassword: string) {
  const response = await apiClient.post<{ message: string; bskyDid: string }>(
    '/v1/integrations/bluesky/connect',
    { identifier, appPassword }
  )
  return response.data
}
