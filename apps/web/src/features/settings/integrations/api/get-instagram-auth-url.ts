import { getApiBaseUrl } from './get-integrations-catalog'

export async function getInstagramAuthUrl(userId: string) {
  const apiBaseUrl = getApiBaseUrl()
  const response = await fetch(
    `${apiBaseUrl}/v1/integrations/instagram/auth-url?userId=${encodeURIComponent(
      userId
    )}`
  )

  if (!response.ok) {
    throw new Error('Failed to create Instagram auth URL')
  }

  const payload = (await response.json()) as { authUrl: string }
  return payload.authUrl
}
