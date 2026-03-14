import axios from 'axios'
import { GRAPH_API } from './instagram-api.constants.js'

export class InstagramMediaApiClient {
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
}