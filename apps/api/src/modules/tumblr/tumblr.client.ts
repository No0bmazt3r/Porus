import {
  buildOauth2AuthUrl,
  exchangeOauth2Code,
  refreshOauth2Token,
  type Oauth2TokenResponse,
} from '../../shared/integrations/index.js'
import {
  TUMBLR_API_BASE,
  TUMBLR_APP_ID,
  TUMBLR_APP_SECRET,
  TUMBLR_AUTHORIZE_URL,
  TUMBLR_REDIRECT_URI,
  TUMBLR_SCOPES,
  TUMBLR_TOKEN_URL,
  assertTumblrConfigured,
} from './tumblr-api.constants.js'
import type { TumblrUserInfo } from './tumblr.types.js'

export class TumblrClient {
  buildAuthUrl(state: string): string {
    assertTumblrConfigured()
    return buildOauth2AuthUrl({
      authorizeEndpoint: TUMBLR_AUTHORIZE_URL,
      clientId: TUMBLR_APP_ID,
      redirectUri: TUMBLR_REDIRECT_URI,
      scope: TUMBLR_SCOPES,
      state,
      responseType: 'code',
      extraParams: { approval_prompt: 'auto' },
    })
  }

  async exchangeCode(code: string): Promise<Oauth2TokenResponse> {
    assertTumblrConfigured()
    return exchangeOauth2Code({
      tokenEndpoint: TUMBLR_TOKEN_URL,
      clientId: TUMBLR_APP_ID,
      clientSecret: TUMBLR_APP_SECRET,
      redirectUri: TUMBLR_REDIRECT_URI,
      code,
      authMethod: 'body',
    })
  }

  async refreshAccessToken(refreshToken: string): Promise<Oauth2TokenResponse> {
    assertTumblrConfigured()
    return refreshOauth2Token({
      tokenEndpoint: TUMBLR_TOKEN_URL,
      clientId: TUMBLR_APP_ID,
      clientSecret: TUMBLR_APP_SECRET,
      refreshToken,
      authMethod: 'body',
    })
  }

  async getUserInfo(accessToken: string): Promise<TumblrUserInfo> {
    const res = await fetch(`${TUMBLR_API_BASE}/user/info`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (!res.ok) {
      throw new Error(`Tumblr user/info failed: ${res.status} ${await res.text().catch(() => '')}`)
    }
    const json = (await res.json()) as { response: { user: TumblrUserInfo } }
    return json.response.user
  }

  async createTextPost(input: {
    accessToken: string
    blogName: string
    title?: string
    body: string
    tags?: string[]
  }): Promise<{ id: string }> {
    const res = await fetch(`${TUMBLR_API_BASE}/blog/${input.blogName}/posts`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${input.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content: [
          ...(input.title ? [{ type: 'text', subtype: 'heading1', text: input.title }] : []),
          { type: 'text', text: input.body },
        ],
        tags: (input.tags ?? []).join(','),
      }),
    })
    if (!res.ok) {
      throw new Error(`Tumblr text post failed: ${res.status} ${await res.text().catch(() => '')}`)
    }
    const json = (await res.json()) as { response: { id: string } }
    return { id: json.response.id }
  }

  async createImagePost(input: {
    accessToken: string
    blogName: string
    imageUrl: string
    caption?: string
    tags?: string[]
  }): Promise<{ id: string }> {
    const res = await fetch(`${TUMBLR_API_BASE}/blog/${input.blogName}/posts`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${input.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content: [
          { type: 'image', media: [{ url: input.imageUrl }] },
          ...(input.caption ? [{ type: 'text', text: input.caption }] : []),
        ],
        tags: (input.tags ?? []).join(','),
      }),
    })
    if (!res.ok) {
      throw new Error(`Tumblr image post failed: ${res.status} ${await res.text().catch(() => '')}`)
    }
    const json = (await res.json()) as { response: { id: string } }
    return { id: json.response.id }
  }

  async getPost(accessToken: string, blogName: string, postId: string) {
    const res = await fetch(
      `${TUMBLR_API_BASE}/blog/${blogName}/posts?id=${encodeURIComponent(postId)}`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    )
    if (!res.ok) {
      throw new Error(`Tumblr get post failed: ${res.status}`)
    }
    return res.json()
  }
}
