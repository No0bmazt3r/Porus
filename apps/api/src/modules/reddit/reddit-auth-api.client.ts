import {
  REDDIT_APP_ID,
  REDDIT_APP_SECRET,
  REDDIT_REDIRECT_URI,
  REDDIT_SCOPES,
  REDDIT_USER_AGENT,
} from './reddit-api.constants.js'

type TokenResponse = {
  access_token: string
  refresh_token: string
  expires_in: number
  scope: string
  token_type: string
}

export class RedditAuthApiClient {
  buildAuthUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: REDDIT_APP_ID,
      response_type: 'code',
      state,
      redirect_uri: REDDIT_REDIRECT_URI,
      duration: 'permanent',
      scope: REDDIT_SCOPES,
    })

    return `https://www.reddit.com/api/v1/authorize?${params.toString()}`
  }

  async exchangeCode(code: string): Promise<TokenResponse> {
    const credentials = Buffer.from(`${REDDIT_APP_ID}:${REDDIT_APP_SECRET}`).toString('base64')

    const res = await fetch('https://www.reddit.com/api/v1/access_token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': REDDIT_USER_AGENT,
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: REDDIT_REDIRECT_URI,
      }),
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(`Reddit token exchange failed: ${res.status} ${text}`)
    }

    return res.json() as Promise<TokenResponse>
  }

  async refreshAccessToken(refreshToken: string): Promise<{ access_token: string; expires_in: number }> {
    const credentials = Buffer.from(`${REDDIT_APP_ID}:${REDDIT_APP_SECRET}`).toString('base64')

    const res = await fetch('https://www.reddit.com/api/v1/access_token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': REDDIT_USER_AGENT,
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
      }),
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(`Reddit token refresh failed: ${res.status} ${text}`)
    }

    return res.json() as Promise<{ access_token: string; expires_in: number }>
  }
}
