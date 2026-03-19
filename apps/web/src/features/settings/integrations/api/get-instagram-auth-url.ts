import { getApiBaseUrl } from './get-integrations-catalog'

export async function getInstagramAuthUrl(userId: string, redirectTo?: string) {
  const apiBaseUrl = getApiBaseUrl()
  const url = new URL(`${apiBaseUrl}/v1/integrations/instagram/auth-url`)
  url.searchParams.set('userId', userId)

  if (redirectTo) {
    url.searchParams.set('redirectTo', redirectTo)
  }

  const response = await fetch(
    url.toString()
  )

  if (!response.ok) {
    throw new Error('Failed to create Instagram auth URL')
  }

  const payload = (await response.json()) as { authUrl: string }
  return payload.authUrl
}
