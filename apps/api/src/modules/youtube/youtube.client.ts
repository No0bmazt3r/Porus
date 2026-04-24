import {
  buildOauth2AuthUrl,
  exchangeOauth2Code,
  refreshOauth2Token,
  type Oauth2TokenResponse,
} from '../../shared/integrations/index.js'
import {
  YOUTUBE_API_BASE,
  YOUTUBE_APP_ID,
  YOUTUBE_APP_SECRET,
  YOUTUBE_AUTHORIZE_URL,
  YOUTUBE_REDIRECT_URI,
  YOUTUBE_SCOPES,
  YOUTUBE_TOKEN_URL,
  YOUTUBE_UPLOAD_BASE,
  assertYoutubeConfigured,
} from './youtube-api.constants.js'
import type { YoutubeChannel } from './youtube.types.js'

export class YoutubeClient {
  buildAuthUrl(state: string): string {
    assertYoutubeConfigured()
    return buildOauth2AuthUrl({
      authorizeEndpoint: YOUTUBE_AUTHORIZE_URL,
      clientId: YOUTUBE_APP_ID,
      redirectUri: YOUTUBE_REDIRECT_URI,
      scope: YOUTUBE_SCOPES,
      state,
      extraParams: {
        access_type: 'offline',
        prompt: 'consent',
        include_granted_scopes: 'true',
      },
    })
  }

  async exchangeCode(code: string): Promise<Oauth2TokenResponse> {
    assertYoutubeConfigured()
    return exchangeOauth2Code({
      tokenEndpoint: YOUTUBE_TOKEN_URL,
      clientId: YOUTUBE_APP_ID,
      clientSecret: YOUTUBE_APP_SECRET,
      redirectUri: YOUTUBE_REDIRECT_URI,
      code,
      authMethod: 'body',
    })
  }

  async refreshAccessToken(refreshToken: string): Promise<Oauth2TokenResponse> {
    assertYoutubeConfigured()
    return refreshOauth2Token({
      tokenEndpoint: YOUTUBE_TOKEN_URL,
      clientId: YOUTUBE_APP_ID,
      clientSecret: YOUTUBE_APP_SECRET,
      refreshToken,
      authMethod: 'body',
    })
  }

  async getMyChannel(accessToken: string): Promise<YoutubeChannel | null> {
    const res = await fetch(
      `${YOUTUBE_API_BASE}/channels?part=snippet,statistics&mine=true`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    )
    if (!res.ok) {
      throw new Error(`YouTube channels list failed: ${res.status} ${await res.text().catch(() => '')}`)
    }
    const json = (await res.json()) as { items?: YoutubeChannel[] }
    return json.items?.[0] ?? null
  }

  async uploadVideo(input: {
    accessToken: string
    title: string
    description?: string
    tags?: string[]
    privacyStatus: 'public' | 'unlisted' | 'private'
    videoUrl: string
  }): Promise<{ id: string }> {
    // Fetch the source media, then upload as multipart.
    const mediaRes = await fetch(input.videoUrl)
    if (!mediaRes.ok) {
      throw new Error(`Failed to fetch source video: ${mediaRes.status}`)
    }
    const mediaBuffer = Buffer.from(await mediaRes.arrayBuffer())
    const contentType = mediaRes.headers.get('content-type') ?? 'video/mp4'

    const metadata = {
      snippet: {
        title: input.title,
        description: input.description ?? '',
        tags: input.tags ?? [],
      },
      status: { privacyStatus: input.privacyStatus },
    }

    const boundary = `----boundary-${Date.now()}`
    const body = Buffer.concat([
      Buffer.from(
        `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: ${contentType}\r\n\r\n`,
        'utf8'
      ),
      mediaBuffer,
      Buffer.from(`\r\n--${boundary}--`, 'utf8'),
    ])

    const res = await fetch(
      `${YOUTUBE_UPLOAD_BASE}/videos?uploadType=multipart&part=snippet,status`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${input.accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
          'Content-Length': String(body.length),
        },
        body,
      }
    )

    if (!res.ok) {
      throw new Error(`YouTube video upload failed: ${res.status} ${await res.text().catch(() => '')}`)
    }
    const json = (await res.json()) as { id: string }
    return { id: json.id }
  }
}
