import {
  buildOauth2AuthUrl,
  exchangeOauth2Code,
  refreshOauth2Token,
  type Oauth2TokenResponse,
} from '../../shared/integrations/index.js'
import {
  PINTEREST_API_BASE,
  PINTEREST_APP_ID,
  PINTEREST_APP_SECRET,
  PINTEREST_AUTHORIZE_URL,
  PINTEREST_REDIRECT_URI,
  PINTEREST_SCOPES,
  PINTEREST_TOKEN_URL,
  assertPinterestConfigured,
} from './pinterest-api.constants.js'
import type { PinterestPin, PinterestUserAccount } from './pinterest.types.js'

export class PinterestClient {
  buildAuthUrl(state: string): string {
    assertPinterestConfigured()
    return buildOauth2AuthUrl({
      authorizeEndpoint: PINTEREST_AUTHORIZE_URL,
      clientId: PINTEREST_APP_ID,
      redirectUri: PINTEREST_REDIRECT_URI,
      scope: PINTEREST_SCOPES,
      state,
    })
  }

  async exchangeCode(code: string): Promise<Oauth2TokenResponse> {
    assertPinterestConfigured()
    return exchangeOauth2Code({
      tokenEndpoint: PINTEREST_TOKEN_URL,
      clientId: PINTEREST_APP_ID,
      clientSecret: PINTEREST_APP_SECRET,
      redirectUri: PINTEREST_REDIRECT_URI,
      code,
      authMethod: 'basic',
    })
  }

  async refreshAccessToken(refreshToken: string): Promise<Oauth2TokenResponse> {
    assertPinterestConfigured()
    return refreshOauth2Token({
      tokenEndpoint: PINTEREST_TOKEN_URL,
      clientId: PINTEREST_APP_ID,
      clientSecret: PINTEREST_APP_SECRET,
      refreshToken,
      authMethod: 'basic',
    })
  }

  async getUserAccount(accessToken: string): Promise<PinterestUserAccount> {
    const res = await fetch(`${PINTEREST_API_BASE}/user_account`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (!res.ok) {
      throw new Error(`Pinterest user_account failed: ${res.status} ${await res.text().catch(() => '')}`)
    }
    return res.json() as Promise<PinterestUserAccount>
  }

  async listBoards(accessToken: string) {
    const res = await fetch(`${PINTEREST_API_BASE}/boards`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (!res.ok) {
      throw new Error(`Pinterest boards list failed: ${res.status}`)
    }
    return res.json()
  }

  async createImagePin(input: {
    accessToken: string
    boardId: string
    title?: string
    description?: string
    imageUrl: string
    link?: string
  }): Promise<PinterestPin> {
    const res = await fetch(`${PINTEREST_API_BASE}/pins`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${input.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        board_id: input.boardId,
        title: input.title,
        description: input.description,
        link: input.link,
        media_source: { source_type: 'image_url', url: input.imageUrl },
      }),
    })
    if (!res.ok) {
      throw new Error(`Pinterest pin create failed: ${res.status} ${await res.text().catch(() => '')}`)
    }
    return res.json() as Promise<PinterestPin>
  }

  async getPinAnalytics(accessToken: string, pinId: string) {
    const res = await fetch(`${PINTEREST_API_BASE}/pins/${pinId}/analytics`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (!res.ok) throw new Error(`Pinterest pin analytics failed: ${res.status}`)
    return res.json()
  }
}
