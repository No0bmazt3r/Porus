import { env } from '../../shared/env.js'

export const YOUTUBE_APP_ID = env.YOUTUBE_APP_ID
export const YOUTUBE_APP_SECRET = env.YOUTUBE_APP_SECRET
export const YOUTUBE_REDIRECT_URI = env.YOUTUBE_REDIRECT_URI
export const YOUTUBE_SCOPES =
  'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly'

export const YOUTUBE_AUTHORIZE_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
export const YOUTUBE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
export const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3'
export const YOUTUBE_UPLOAD_BASE = 'https://www.googleapis.com/upload/youtube/v3'

// Quota costs per operation (approximate, per YouTube Data API docs)
export const YOUTUBE_QUOTA_COST = {
  videoInsert: 1600, // conservative — docs vary between 100 and 1600
  channelsList: 1,
  videosList: 1,
}

// Daily quota cap — default per project
export const YOUTUBE_DAILY_QUOTA_CAP = 10_000

export function assertYoutubeConfigured() {
  if (!YOUTUBE_APP_ID || !YOUTUBE_APP_SECRET) {
    throw new Error(
      'YouTube is not configured. Set YOUTUBE_APP_ID and YOUTUBE_APP_SECRET in apps/api/.env.local. Create an OAuth client at https://console.cloud.google.com'
    )
  }
}
