import { getApiBaseUrl } from './get-integrations-catalog'

export async function getPinterestAuthUrl(userId: string, redirectTo: string): Promise<string> {
  const params = new URLSearchParams({ userId, redirectTo })
  const response = await fetch(`${getApiBaseUrl()}/v1/integrations/pinterest/auth-url?${params.toString()}`)

  if (!response.ok) {
    throw new Error('Failed to get Pinterest auth URL')
  }

  const data = (await response.json()) as { authUrl: string }
  return data.authUrl
}
