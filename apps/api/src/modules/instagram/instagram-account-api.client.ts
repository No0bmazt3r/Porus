import axios from 'axios'
import { GRAPH_API } from './instagram-api.constants.js'

export class InstagramAccountApiClient {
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

  async getAccountInsights(
    igUserId: string,
    accessToken: string,
    metric: string,
    period: string,
    since?: number,
    until?: number,
    metricType?: string,
    breakdown?: string
  ) {
    const response = await axios.get(`${GRAPH_API}/${igUserId}/insights`, {
      params: {
        metric,
        period,
        ...(since ? { since } : {}),
        ...(until ? { until } : {}),
        ...(metricType ? { metric_type: metricType } : {}),
        ...(breakdown ? { breakdown } : {}),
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
        fields: 'id,media_type,timestamp,permalink,like_count,comments_count,media_url,thumbnail_url',
        limit,
        access_token: accessToken,
      },
    })

    return response.data.data as Array<{
      id: string
      media_type: 'IMAGE' | 'VIDEO' | 'REELS' | 'CAROUSEL_ALBUM'
      timestamp?: string
      permalink?: string
      like_count?: number
      comments_count?: number
      media_url?: string
      thumbnail_url?: string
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