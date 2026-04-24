import { getApiBaseUrl } from './get-integrations-catalog'

export async function getYoutubeAuthUrl(userId: string, redirectTo: string): Promise<string> {
  const params = new URLSearchParams({ userId, redirectTo })
  const response = await fetch(`${getApiBaseUrl()}/v1/integrations/youtube/auth-url?${params.toString()}`)

  if (!response.ok) {
    throw new Error('Failed to get YouTube auth URL')
  }

  const data = (await response.json()) as { authUrl: string }
  return data.authUrl
}
