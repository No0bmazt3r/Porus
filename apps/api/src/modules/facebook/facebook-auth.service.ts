import { encryptToken } from '../../shared/security/token-cipher.js'
import { encodeOauthState, decodeOauthState } from '../../shared/integrations/index.js'
import { parseFacebookError } from './facebook.error.js'
import { FacebookClient } from './facebook.client.js'
import { FacebookRepository } from './facebook.repository.js'
import type { FacebookOauthState } from './facebook.types.js'

export class FacebookAuthService {
  constructor(
    private readonly repository: FacebookRepository,
    private readonly client: FacebookClient
  ) {}

  buildAuthUrl(userId: string, redirectTo?: string): string {
    const state = encodeOauthState<FacebookOauthState>({
      userId,
      ...(redirectTo ? { redirectTo } : {}),
    })
    return this.client.buildAuthUrl(state)
  }

  async handleCallback(code: string, encodedState: string) {
    const state = decodeOauthState<FacebookOauthState>(encodedState)

    try {
      // 1. Short-lived user token
      const shortLived = await this.client.exchangeCode(code)
      // 2. Long-lived user token (for refreshing page tokens later)
      const longLived = await this.client.getLongLivedUserToken(shortLived.access_token)

      // 3. Enumerate pages the user admins
      const pages = await this.client.listUserPages(longLived.access_token)
      if (pages.length === 0) {
        throw new Error('No Facebook pages found for this user (admin access required)')
      }

      // Pick the first page by default — user can switch via setPrimaryConnection later
      const page = pages[0]
      const userTokenExpiresAt = longLived.expires_in
        ? new Date(Date.now() + longLived.expires_in * 1000)
        : undefined

      const connection = await this.repository.upsertConnection({
        userId: state.userId,
        pageId: page.id,
        pageName: page.name,
        encryptedToken: encryptToken(page.access_token),
        encryptedUserToken: encryptToken(longLived.access_token),
        userTokenExpiresAt,
        followersCount: page.followers_count,
      })

      return {
        connected: true,
        userId: state.userId,
        pageId: page.id,
        pageName: page.name,
        connectionId: connection.id,
        redirectTo: state.redirectTo ?? '/settings/integrations',
      }
    } catch (error) {
      throw new Error(parseFacebookError(error))
    }
  }
}
