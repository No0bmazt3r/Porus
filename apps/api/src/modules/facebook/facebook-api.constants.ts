import { env } from '../../shared/env.js'

export const FACEBOOK_APP_ID = env.FACEBOOK_APP_ID
export const FACEBOOK_APP_SECRET = env.FACEBOOK_APP_SECRET
export const FACEBOOK_REDIRECT_URI = env.FACEBOOK_REDIRECT_URI
export const FACEBOOK_GRAPH_API_VERSION = env.FACEBOOK_GRAPH_API_VERSION
export const FACEBOOK_GRAPH_API_BASE = env.FACEBOOK_GRAPH_API_BASE

// Permissions needed to publish to Pages and read basic insights
export const FACEBOOK_SCOPES = 'pages_manage_posts,pages_read_engagement,pages_show_list,read_insights'

export const FACEBOOK_AUTHORIZE_URL = `https://www.facebook.com/${FACEBOOK_GRAPH_API_VERSION}/dialog/oauth`
export const FACEBOOK_TOKEN_URL = `${FACEBOOK_GRAPH_API_BASE}/oauth/access_token`

export function assertFacebookConfigured() {
  if (!FACEBOOK_APP_ID || !FACEBOOK_APP_SECRET) {
    throw new Error(
      'Facebook is not configured. Set FACEBOOK_APP_ID and FACEBOOK_APP_SECRET in apps/api/.env.local. Create a Meta app at https://developers.facebook.com'
    )
  }
}
