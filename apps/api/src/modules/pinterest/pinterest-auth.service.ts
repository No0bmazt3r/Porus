import { encryptToken } from '../../shared/security/token-cipher.js'
import { encodeOauthState, decodeOauthState } from '../../shared/integrations/index.js'
import { parsePinterestError } from './pinterest.error.js'
import { PinterestClient } from './pinterest.client.js'
import { PinterestRepository } from './pinterest.repository.js'
import type { PinterestOauthState } from './pinterest.types.js'

export class PinterestAuthService {
  constructor(
    private readonly repository: PinterestRepository,
    private readonly client: PinterestClient
  ) {}

  buildAuthUrl(userId: string, redirectTo?: string): string {
    const state = encodeOauthState<PinterestOauthState>({
      userId,
      ...(redirectTo ? { redirectTo } : {}),
    })
    return this.client.buildAuthUrl(state)
  }

  async handleCallback(code: string, encodedState: string) {
    const state = decodeOauthState<PinterestOauthState>(encodedState)

    try {
      const tokens = await this.client.exchangeCode(code)
      const accessToken = tokens.access_token
      const account = await this.client.getUserAccount(accessToken)

      const tokenExpiresAt = tokens.expires_in
        ? new Date(Date.now() + tokens.expires_in * 1000)
        : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

      if (!tokens.refresh_token) {
        throw new Error('Pinterest did not return a refresh_token; check app scopes')
      }

      const connection = await this.repository.upsertConnection({
        userId: state.userId,
        pinterestUserId: account.id,
        pinterestUsername: account.username,
        encryptedToken: encryptToken(accessToken),
        encryptedRefreshToken: encryptToken(tokens.refresh_token),
        tokenExpiresAt,
        followersCount: account.follower_count,
      })

      return {
        connected: true,
        userId: state.userId,
        pinterestUsername: account.username,
        pinterestUserId: account.id,
        connectionId: connection.id,
        redirectTo: state.redirectTo ?? '/settings/integrations',
      }
    } catch (error) {
      throw new Error(parsePinterestError(error))
    }
  }
}
