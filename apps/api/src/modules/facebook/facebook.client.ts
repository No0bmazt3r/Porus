import {
  FACEBOOK_APP_ID,
  FACEBOOK_APP_SECRET,
  FACEBOOK_AUTHORIZE_URL,
  FACEBOOK_GRAPH_API_BASE,
  FACEBOOK_REDIRECT_URI,
  FACEBOOK_SCOPES,
  FACEBOOK_TOKEN_URL,
  assertFacebookConfigured,
} from './facebook-api.constants.js'
import type { FacebookPage } from './facebook.types.js'

type TokenResponse = {
  access_token: string
  token_type?: string
  expires_in?: number
}

export class FacebookClient {
  buildAuthUrl(state: string): string {
    assertFacebookConfigured()
    const params = new URLSearchParams({
      client_id: FACEBOOK_APP_ID,
      redirect_uri: FACEBOOK_REDIRECT_URI,
      state,
      scope: FACEBOOK_SCOPES,
      response_type: 'code',
    })
    return `${FACEBOOK_AUTHORIZE_URL}?${params.toString()}`
  }

  async exchangeCode(code: string): Promise<TokenResponse> {
    assertFacebookConfigured()
    // Facebook uses GET with query params for token exchange
    const params = new URLSearchParams({
      client_id: FACEBOOK_APP_ID,
      client_secret: FACEBOOK_APP_SECRET,
      redirect_uri: FACEBOOK_REDIRECT_URI,
      code,
    })
    const res = await fetch(`${FACEBOOK_TOKEN_URL}?${params.toString()}`)
    if (!res.ok) {
      throw new Error(`Facebook token exchange failed: ${res.status} ${await res.text().catch(() => '')}`)
    }
    return res.json() as Promise<TokenResponse>
  }

  async getLongLivedUserToken(shortLivedToken: string): Promise<TokenResponse> {
    assertFacebookConfigured()
    const params = new URLSearchParams({
      grant_type: 'fb_exchange_token',
      client_id: FACEBOOK_APP_ID,
      client_secret: FACEBOOK_APP_SECRET,
      fb_exchange_token: shortLivedToken,
    })
    const res = await fetch(`${FACEBOOK_TOKEN_URL}?${params.toString()}`)
    if (!res.ok) {
      throw new Error(`Facebook long-lived token exchange failed: ${res.status}`)
    }
    return res.json() as Promise<TokenResponse>
  }

  async listUserPages(userToken: string): Promise<FacebookPage[]> {
    const res = await fetch(
      `${FACEBOOK_GRAPH_API_BASE}/me/accounts?fields=id,name,access_token,category,tasks,followers_count`,
      { headers: { Authorization: `Bearer ${userToken}` } }
    )
    if (!res.ok) {
      throw new Error(`Facebook listUserPages failed: ${res.status} ${await res.text().catch(() => '')}`)
    }
    const json = (await res.json()) as { data: FacebookPage[] }
    return json.data ?? []
  }

  async createTextPost(input: {
    pageAccessToken: string
    pageId: string
    message: string
    link?: string
  }): Promise<{ id: string; post_id?: string }> {
    const body = new URLSearchParams({
      message: input.message,
      ...(input.link ? { link: input.link } : {}),
      access_token: input.pageAccessToken,
    })
    const res = await fetch(`${FACEBOOK_GRAPH_API_BASE}/${input.pageId}/feed`, {
      method: 'POST',
      body,
    })
    if (!res.ok) {
      throw new Error(`Facebook text post failed: ${res.status} ${await res.text().catch(() => '')}`)
    }
    return res.json() as Promise<{ id: string; post_id?: string }>
  }

  async createImagePost(input: {
    pageAccessToken: string
    pageId: string
    imageUrl: string
    message?: string
  }): Promise<{ id: string; post_id?: string }> {
    const body = new URLSearchParams({
      url: input.imageUrl,
      ...(input.message ? { message: input.message } : {}),
      access_token: input.pageAccessToken,
    })
    const res = await fetch(`${FACEBOOK_GRAPH_API_BASE}/${input.pageId}/photos`, {
      method: 'POST',
      body,
    })
    if (!res.ok) {
      throw new Error(`Facebook image post failed: ${res.status} ${await res.text().catch(() => '')}`)
    }
    return res.json() as Promise<{ id: string; post_id?: string }>
  }

  async getPageInsights(pageAccessToken: string, pageId: string) {
    const res = await fetch(
      `${FACEBOOK_GRAPH_API_BASE}/${pageId}/insights?metric=page_impressions,page_post_engagements,page_fans&period=day`,
      { headers: { Authorization: `Bearer ${pageAccessToken}` } }
    )
    if (!res.ok) {
      throw new Error(`Facebook page insights failed: ${res.status}`)
    }
    return res.json()
  }
}
