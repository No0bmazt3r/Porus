import { env } from '../../shared/env.js'

export const PINTEREST_APP_ID = env.PINTEREST_APP_ID
export const PINTEREST_APP_SECRET = env.PINTEREST_APP_SECRET
export const PINTEREST_REDIRECT_URI = env.PINTEREST_REDIRECT_URI
// Space-delimited scopes
export const PINTEREST_SCOPES = 'boards:read,boards:write,pins:read,pins:write,user_accounts:read'

export const PINTEREST_AUTHORIZE_URL = 'https://www.pinterest.com/oauth/'
export const PINTEREST_TOKEN_URL = 'https://api.pinterest.com/v5/oauth/token'
export const PINTEREST_API_BASE = 'https://api.pinterest.com/v5'

export function assertPinterestConfigured() {
  if (!PINTEREST_APP_ID || !PINTEREST_APP_SECRET) {
    throw new Error(
      'Pinterest is not configured. Set PINTEREST_APP_ID and PINTEREST_APP_SECRET in apps/api/.env.local. Create an app at https://developers.pinterest.com'
    )
  }
}
