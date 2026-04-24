import { getApiBaseUrl } from './get-integrations-catalog'

export async function getTumblrAuthUrl(userId: string, redirectTo: string): Promise<string> {
  const params = new URLSearchParams({ userId, redirectTo })
  const response = await fetch(`${getApiBaseUrl()}/v1/integrations/tumblr/auth-url?${params.toString()}`)

  if (!response.ok) {
    throw new Error('Failed to get Tumblr auth URL')
  }

  const data = (await response.json()) as { authUrl: string }
  return data.authUrl
}
