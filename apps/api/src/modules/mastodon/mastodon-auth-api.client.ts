import { MASTODON_APP_NAME, MASTODON_REDIRECT_URI, MASTODON_SCOPES } from './mastodon-api.constants.js'

// In-memory cache of per-instance OAuth app credentials.
// Avoids re-registering on every auth request within a process lifetime.
const instanceAppCache = new Map<string, { clientId: string; clientSecret: string }>()

export class MastodonAuthApiClient {
  async registerApp(instanceUrl: string): Promise<{ clientId: string; clientSecret: string }> {
    const cached = instanceAppCache.get(instanceUrl)
    if (cached) return cached

    const res = await fetch(`https://${instanceUrl}/api/v1/apps`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_name: MASTODON_APP_NAME,
        redirect_uris: MASTODON_REDIRECT_URI,
        scopes: MASTODON_SCOPES,
      }),
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(`Failed to register Mastodon app on ${instanceUrl}: ${res.status} ${text}`)
    }

    const data = await res.json() as { client_id: string; client_secret: string }
    const result = { clientId: data.client_id, clientSecret: data.client_secret }
    instanceAppCache.set(instanceUrl, result)
    return result
  }

  buildAuthUrl(instanceUrl: string, clientId: string, state: string): string {
    const params = new URLSearchParams({
      client_id: clientId,
      scope: MASTODON_SCOPES,
      redirect_uri: MASTODON_REDIRECT_URI,
      response_type: 'code',
      state,
    })

    return `https://${instanceUrl}/oauth/authorize?${params.toString()}`
  }

  async exchangeCodeForToken(input: {
    instanceUrl: string
    code: string
    clientId: string
    clientSecret: string
  }): Promise<string> {
    const res = await fetch(`https://${input.instanceUrl}/oauth/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: input.clientId,
        client_secret: input.clientSecret,
        redirect_uri: MASTODON_REDIRECT_URI,
        grant_type: 'authorization_code',
        code: input.code,
        scope: MASTODON_SCOPES,
      }),
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(`Token exchange failed on ${input.instanceUrl}: ${res.status} ${text}`)
    }

    const data = await res.json() as { access_token: string }
    return data.access_token
  }
}
