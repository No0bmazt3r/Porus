import { getApiBaseUrl } from './get-integrations-catalog'

export async function getMastodonAuthUrl(
  userId: string,
  instanceUrl: string,
  redirectTo: string
): Promise<string> {
  const params = new URLSearchParams({ userId, instanceUrl, redirectTo })
  const response = await fetch(`${getApiBaseUrl()}/v1/integrations/mastodon/auth-url?${params.toString()}`)

  if (!response.ok) {
    throw new Error('Failed to get Mastodon auth URL')
  }

  const data = await response.json() as { authUrl: string }
  return data.authUrl
}
