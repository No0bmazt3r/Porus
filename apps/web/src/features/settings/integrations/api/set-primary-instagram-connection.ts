import { getApiBaseUrl } from './get-integrations-catalog'

export async function setPrimaryInstagramConnection(userId: string, igUserId: string) {
  const apiBaseUrl = getApiBaseUrl()
  const response = await fetch(
    `${apiBaseUrl}/v1/integrations/instagram/connections/${encodeURIComponent(igUserId)}/primary`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId }),
    }
  )

  if (!response.ok) {
    throw new Error('Failed to switch active Instagram account')
  }

  return response.json()
}
