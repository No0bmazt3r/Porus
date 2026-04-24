import { encryptToken } from '../../shared/security/token-cipher.js'
import {
  encodeOauthState,
  decodeOauthState,
} from '../../shared/integrations/index.js'
import { parseTumblrError } from './tumblr.error.js'
import { TumblrClient } from './tumblr.client.js'
import { TumblrRepository } from './tumblr.repository.js'
import type { TumblrOauthState } from './tumblr.types.js'

export class TumblrAuthService {
  constructor(
    private readonly repository: TumblrRepository,
    private readonly client: TumblrClient
  ) {}

  buildAuthUrl(userId: string, redirectTo?: string): string {
    const state = encodeOauthState<TumblrOauthState>({
      userId,
      ...(redirectTo ? { redirectTo } : {}),
    })
    return this.client.buildAuthUrl(state)
  }

  async handleCallback(code: string, encodedState: string) {
    const state = decodeOauthState<TumblrOauthState>(encodedState)

    try {
      const tokens = await this.client.exchangeCode(code)
      const accessToken = tokens.access_token
      const userInfo = await this.client.getUserInfo(accessToken)

      const primaryBlog = userInfo.blogs.find((b) => b.primary) ?? userInfo.blogs[0]
      const tokenExpiresAt = tokens.expires_in
        ? new Date(Date.now() + tokens.expires_in * 1000)
        : undefined

      const connection = await this.repository.upsertConnection({
        userId: state.userId,
        tumblrUserName: userInfo.name,
        encryptedToken: encryptToken(accessToken),
        encryptedRefreshToken: tokens.refresh_token ? encryptToken(tokens.refresh_token) : undefined,
        tokenExpiresAt,
        blogNames: userInfo.blogs.map((b) => ({
          name: b.name,
          title: b.title,
          primary: b.primary,
        })),
        primaryBlogName: primaryBlog?.name,
      })

      return {
        connected: true,
        userId: state.userId,
        tumblrUserName: userInfo.name,
        connectionId: connection.id,
        redirectTo: state.redirectTo ?? '/settings/integrations',
      }
    } catch (error) {
      throw new Error(parseTumblrError(error))
    }
  }
}
