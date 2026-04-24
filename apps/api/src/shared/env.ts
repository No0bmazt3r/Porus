import { config } from 'dotenv'
import { z } from 'zod'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const NODE_ENV = process.env.NODE_ENV || 'development'
const moduleDir = path.dirname(fileURLToPath(import.meta.url))
const apiRootFromModule = path.resolve(moduleDir, '..', '..')

/**
 * Load environment variables from multiple files.
 * The order of loading determines priority: first loaded values are NOT overwritten by subsequent loads.
 * Priority (highest to lowest):
 * 1. .env.local
 * 2. .env.production (if NODE_ENV=production) or .env.development
 * 3. .env
 */
const envFiles = [
  '.env.local',
  `.env.${NODE_ENV}`,
  '.env'
]

const lookupRoots = [
  process.cwd(),
  path.resolve(process.cwd(), 'apps/api'),
  apiRootFromModule,
]

const loadedPaths = new Set<string>()

for (const root of lookupRoots) {
  for (const file of envFiles) {
    const filePath = path.resolve(root, file)
    if (loadedPaths.has(filePath)) continue

    if (fs.existsSync(filePath)) {
      config({ path: filePath })
      loadedPaths.add(filePath)
    }
  }
}

const booleanFromEnv = z.preprocess((value) => {
  if (typeof value === 'boolean') return value
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    if (['true', '1', 'yes', 'on'].includes(normalized)) return true
    if (['false', '0', 'no', 'off'].includes(normalized)) return false
  }

  return value
}, z.boolean())

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  CLERK_SECRET_KEY: z.string().min(1),
  CLERK_WEBHOOK_SECRET: z.string().min(1).optional(),
  WEB_ORIGIN: z.string().url().default('http://localhost:5173'),
  FRONTEND_URL: z.string().url().default('http://localhost:3000'),
  API_PUBLIC_URL: z.string().url().optional(),
  SCHEDULER_DRIVER: z.enum(['database']).default('database'),
  SCHEDULER_PROCESS_BATCH_SIZE: z.coerce.number().int().positive().default(10),
  SCHEDULER_TRIGGER_TOKEN: z.string().min(1).optional(),
  INSTAGRAM_APP_ID: z.string().min(1),
  INSTAGRAM_APP_SECRET: z.string().min(1),
  INSTAGRAM_REDIRECT_URI: z.string().url(),
  TOKEN_ENCRYPTION_KEY: z.string().regex(/^[a-fA-F0-9]{64}$/),
  INSTAGRAM_GRAPH_API_VERSION: z.string().default('v25.0'),
  INSTAGRAM_GRAPH_API_BASE: z.string().url().default('https://graph.facebook.com/v25.0'),
  GEMINI_API_KEY: z.string().min(1).optional(),
  GEMINI_MODEL: z.string().min(1).default('gemini-2.0-flash'),
  GEMINI_INSIGHTS_API_KEY: z.string().min(1).optional(),
  GEMINI_INSIGHTS_MODEL: z.string().min(1).default('gemini-2.0-flash'),
  AI_INSIGHTS_FREE_TTL_MINUTES: z.coerce.number().int().min(0).default(0),
  AI_INSIGHTS_PAID_UPDATE_HOURS: z.coerce.number().int().min(1).default(1),
  AI_SUGGESTIONS_API_KEY: z.string().min(1).optional(),
  AI_SUGGESTIONS_API_URL: z.string().url().optional(),
  ANALYTICS_REFRESH_HOURS: z.coerce.number().int().min(1).max(24).default(6),
  ANALYTICS_SNAPSHOT_TTL_HOURS: z.coerce.number().int().min(1).max(24).default(6),
  ANALYTICS_ENGAGEMENT_FALLBACK_PERCENT: z.coerce.number().min(0).max(100).default(1),
  ANALYTICS_DEBUG_USER_IDS: z.string().optional(),
  MINIO_ENDPOINT: z.string().min(1).default('localhost'),
  MINIO_PORT: z.coerce.number().int().positive().default(9000),
  MINIO_USE_SSL: booleanFromEnv.default(false),
  MINIO_ACCESS_KEY: z.string().min(1),
  MINIO_SECRET_KEY: z.string().min(1),
  MINIO_BUCKET: z.string().min(1).default('porus-media'),
  MINIO_PUBLIC_BASE_URL: z.string().url().default('http://localhost:9000'),
  PUBLISH_PRESIGN_TTL_SECONDS: z.coerce.number().int().positive().default(3600),
  BLUESKY_SERVICE_URL: z.string().url().default('https://bsky.social'),
  MASTODON_REDIRECT_URI: z.string().url().default('http://localhost:4000/v1/integrations/mastodon/callback'),
  REDDIT_APP_ID: z.string().min(1),
  REDDIT_APP_SECRET: z.string().min(1),
  REDDIT_REDIRECT_URI: z.string().url().default('http://localhost:4000/v1/integrations/reddit/callback'),
  REDDIT_USER_AGENT: z.string().min(1).default('web:com.porus:v1.0.0 (by /u/porus_app)'),

  // TODO: CONFIGURE TUMBLR — register an OAuth app at https://www.tumblr.com/oauth/apps
  // Callback URL: http://localhost:4000/v1/integrations/tumblr/callback
  TUMBLR_APP_ID: z.string().default(''),
  TUMBLR_APP_SECRET: z.string().default(''),
  TUMBLR_REDIRECT_URI: z.string().url().default('http://localhost:4000/v1/integrations/tumblr/callback'),

  // TODO: CONFIGURE PINTEREST — create app at https://developers.pinterest.com
  // Callback URL: http://localhost:4000/v1/integrations/pinterest/callback
  // Required scopes: pins:read, pins:write, boards:read, boards:write, user_accounts:read
  PINTEREST_APP_ID: z.string().default(''),
  PINTEREST_APP_SECRET: z.string().default(''),
  PINTEREST_REDIRECT_URI: z.string().url().default('http://localhost:4000/v1/integrations/pinterest/callback'),

  // TODO: CONFIGURE YOUTUBE — create OAuth 2.0 client at https://console.cloud.google.com
  // Enable the YouTube Data API v3; callback URL registered against the client
  // Callback URL: http://localhost:4000/v1/integrations/youtube/callback
  // Required scopes: https://www.googleapis.com/auth/youtube.upload, https://www.googleapis.com/auth/youtube.readonly
  YOUTUBE_APP_ID: z.string().default(''),
  YOUTUBE_APP_SECRET: z.string().default(''),
  YOUTUBE_REDIRECT_URI: z.string().url().default('http://localhost:4000/v1/integrations/youtube/callback'),

  // TODO: CONFIGURE FACEBOOK — create Meta app at https://developers.facebook.com
  // Add Facebook Login + Pages API products; callback URL registered
  // Callback URL: http://localhost:4000/v1/integrations/facebook/callback
  // Required permissions: pages_manage_posts, pages_read_engagement, pages_show_list, read_insights
  FACEBOOK_APP_ID: z.string().default(''),
  FACEBOOK_APP_SECRET: z.string().default(''),
  FACEBOOK_REDIRECT_URI: z.string().url().default('http://localhost:4000/v1/integrations/facebook/callback'),
  FACEBOOK_GRAPH_API_VERSION: z.string().default('v21.0'),
  FACEBOOK_GRAPH_API_BASE: z.string().url().default('https://graph.facebook.com/v21.0'),
  IMAGE_GEN_BASE_URL: z.string().url().default('https://router.huggingface.co'),
  IMAGE_GEN_TIMEOUT_MS: z.coerce.number().int().positive().default(120000),
  HF_API_TOKEN: z.string().min(1).optional(),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('Invalid environment variables', parsed.error.flatten().fieldErrors)
  throw new Error('Invalid environment configuration')
}

export const env = parsed.data
