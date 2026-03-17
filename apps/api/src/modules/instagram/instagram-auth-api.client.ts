import axios from 'axios'
import { env } from '../../shared/env.js'
import { FACEBOOK_OAUTH, GRAPH_API } from './instagram-api.constants.js'

export class InstagramAuthApiClient {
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

    return response.data as {
      access_token: string
      token_type: string
      expires_in?: number | string
    }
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
}