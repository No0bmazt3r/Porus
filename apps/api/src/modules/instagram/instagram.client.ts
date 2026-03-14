import axios from 'axios'
import { env } from '../../shared/env.js'

const GRAPH_API = env.INSTAGRAM_GRAPH_API_BASE.replace(/\/$/, '')
const FACEBOOK_OAUTH = `https://www.facebook.com/${env.INSTAGRAM_GRAPH_API_VERSION}/dialog/oauth`

export class InstagramClient {
  buildAuthUrl(state: string) {
    const scopes = [
      'instagram_basic',
      'instagram_content_publish',
      'instagram_manage_insights',
      'instagram_manage_comments',
      'business_management',
      'pages_show_list',
      'pages_read_engagement',
    ].join(',')

    const url = new URL(FACEBOOK_OAUTH)
    url.searchParams.set('client_id', env.INSTAGRAM_APP_ID)
    url.searchParams.set('redirect_uri', env.INSTAGRAM_REDIRECT_URI)
    url.searchParams.set('response_type', 'code')
    url.searchParams.set('state', state)

    // Append scope without double-encoding commas — Meta's dialog parser is sensitive to %2C
    return `${url.toString()}&scope=${scopes}`
  }

  async exchangeCodeForShortLivedToken(code: string) {
    const response = await axios.get(`${GRAPH_API}/oauth/access_token`, {
      params: {
        client_id: env.INSTAGRAM_APP_ID,
        client_secret: env.INSTAGRAM_APP_SECRET,
        redirect_uri: env.INSTAGRAM_REDIRECT_URI,
        code,
      },
    })

    return response.data as { access_token: string; token_type: string }
  }

  async exchangeForLongLivedToken(shortLivedToken: string) {
    const response = await axios.get(`${GRAPH_API}/oauth/access_token`, {
      params: {
        grant_type: 'fb_exchange_token',
        client_id: env.INSTAGRAM_APP_ID,
        client_secret: env.INSTAGRAM_APP_SECRET,
        fb_exchange_token: shortLivedToken,
      },
    })

    return response.data as { access_token: string; token_type: string; expires_in: number }
  }

  async listFacebookPages(accessToken: string) {
    const response = await axios.get(`${GRAPH_API}/me/accounts`, {
      params: { access_token: accessToken },
    })

    return response.data.data as Array<{
      id: string
      name: string
      access_token: string
    }>
  }

  async getPageDetails(pageId: string, pageAccessToken: string) {
    const response = await axios.get(`${GRAPH_API}/${pageId}`, {
      params: {
        fields: 'instagram_business_account,name,id',
        access_token: pageAccessToken,
      },
    })

    return response.data as {
      id: string
      name?: string
      instagram_business_account?: { id: string }
    }
  }

  async getInstagramBusinessAccount(pageId: string, pageAccessToken: string) {
    const pageDetails = await this.getPageDetails(pageId, pageAccessToken)
    return pageDetails.instagram_business_account
  }

  async getIgProfile(igUserId: string, accessToken: string) {
    const response = await axios.get(`${GRAPH_API}/${igUserId}`, {
      params: {
        fields: 'id,username,name,followers_count,biography,profile_picture_url',
        access_token: accessToken,
      },
    })

    return response.data as {
      id: string
      username?: string
      name?: string
      followers_count?: number
    }
  }

  async createMediaContainer(igUserId: string, params: Record<string, unknown>) {
    const response = await axios.post(`${GRAPH_API}/${igUserId}/media`, null, {
      params,
    })

    return response.data as { id: string }
  }

  async getContainerStatus(containerId: string, accessToken: string) {
    const response = await axios.get(`${GRAPH_API}/${containerId}`, {
      params: {
        fields: 'status_code',
        access_token: accessToken,
      },
    })

    return response.data as { status_code: 'IN_PROGRESS' | 'FINISHED' | 'ERROR' | 'EXPIRED' }
  }

  async publishMedia(igUserId: string, creationId: string, accessToken: string, scheduledPublishTime?: number) {
    const response = await axios.post(`${GRAPH_API}/${igUserId}/media_publish`, null, {
      params: {
        creation_id: creationId,
        ...(scheduledPublishTime ? { scheduled_publish_time: scheduledPublishTime } : {}),
        access_token: accessToken,
      },
    })

    return response.data as { id: string }
  }

  async getPostInsights(mediaId: string, accessToken: string, metrics: string) {
    const response = await axios.get(`${GRAPH_API}/${mediaId}/insights`, {
      params: {
        metric: metrics,
        access_token: accessToken,
      },
    })

    return response.data as {
      data: Array<{ name: string; values: Array<{ value: number }> }>
    }
  }

  async getMediaDetails(mediaId: string, accessToken: string) {
    const response = await axios.get(`${GRAPH_API}/${mediaId}`, {
      params: {
        fields: 'like_count,comments_count,media_type,timestamp,permalink',
        access_token: accessToken,
      },
    })

    return response.data as {
      like_count?: number
      comments_count?: number
      media_type?: string
      timestamp?: string
      permalink?: string
    }
  }

  async getAccountInsights(
    igUserId: string,
    accessToken: string,
    metric: string,
    period: string,
    since?: number,
    until?: number
  ) {
    const response = await axios.get(`${GRAPH_API}/${igUserId}/insights`, {
      params: {
        metric,
        period,
        ...(since ? { since } : {}),
        ...(until ? { until } : {}),
        access_token: accessToken,
      },
    })

    return response.data as {
      data: Array<{
        name: string
        values?: Array<{ value: unknown; end_time?: string }>
        total_value?: {
          breakdowns?: Array<{
            dimension_keys?: string[]
            results?: Array<{
              dimension_values?: string[]
              value?: number
            }>
          }>
        }
      }>
    }
  }

  async listRecentMedia(igUserId: string, accessToken: string, limit = 20) {
    const response = await axios.get(`${GRAPH_API}/${igUserId}/media`, {
      params: {
        fields: 'id,media_type,timestamp,permalink,like_count,comments_count',
        limit,
        access_token: accessToken,
      },
    })

    return response.data.data as Array<{
      id: string
      media_type: 'IMAGE' | 'VIDEO' | 'REELS' | 'CAROUSEL_ALBUM'
      like_count?: number
      comments_count?: number
    }>
  }

  async refreshLongLivedToken(token: string) {
    const response = await axios.get('https://graph.instagram.com/refresh_access_token', {
      params: {
        grant_type: 'ig_refresh_token',
        access_token: token,
      },
    })

    return response.data as { access_token: string; expires_in: number }
  }
}
