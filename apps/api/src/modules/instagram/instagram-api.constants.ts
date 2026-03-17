import { env } from '../../shared/env.js'

export const GRAPH_API = env.INSTAGRAM_GRAPH_API_BASE.replace(/\/$/, '')
export const FACEBOOK_OAUTH = `https://www.facebook.com/${env.INSTAGRAM_GRAPH_API_VERSION}/dialog/oauth`