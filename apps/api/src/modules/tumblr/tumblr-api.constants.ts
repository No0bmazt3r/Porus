import { env } from '../../shared/env.js'

export const TUMBLR_APP_ID = env.TUMBLR_APP_ID
export const TUMBLR_APP_SECRET = env.TUMBLR_APP_SECRET
export const TUMBLR_REDIRECT_URI = env.TUMBLR_REDIRECT_URI
// Scopes (space-delimited): https://www.tumblr.com/docs/en/api/v2#oauth2
export const TUMBLR_SCOPES = 'basic write offline_access'

export const TUMBLR_AUTHORIZE_URL = 'https://www.tumblr.com/oauth2/authorize'
export const TUMBLR_TOKEN_URL = 'https://api.tumblr.com/v2/oauth2/token'
export const TUMBLR_API_BASE = 'https://api.tumblr.com/v2'

export function assertTumblrConfigured() {
  if (!TUMBLR_APP_ID || !TUMBLR_APP_SECRET) {
    throw new Error(
      'Tumblr is not configured. Set TUMBLR_APP_ID and TUMBLR_APP_SECRET in apps/api/.env.local. Register an OAuth app at https://www.tumblr.com/oauth/apps'
    )
  }
}
