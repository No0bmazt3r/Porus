import { getApiBaseUrl } from './get-integrations-catalog'

export async function disconnectInstagramConnection(userId: string, igUserId: string) {
  const apiBaseUrl = getApiBaseUrl()
  const url = new URL(
    `${apiBaseUrl}/v1/integrations/instagram/connections/${encodeURIComponent(igUserId)}`
  )
  url.searchParams.set('userId', userId)

  const response = await fetch(url.toString(), {
    method: 'DELETE',
  })

  if (!response.ok) {
    throw new Error('Failed to disconnect Instagram account')
  }

  return response.json()
}
