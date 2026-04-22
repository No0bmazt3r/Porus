import { encryptToken } from '../../shared/security/token-cipher.js'
import { parseRedditError } from './reddit.error.js'
import { RedditClient } from './reddit.client.js'
import { RedditRepository } from './reddit.repository.js'
import { RedditOauthStateService } from './reddit-oauth-state.service.js'

export class RedditAuthService {
  private readonly stateService = new RedditOauthStateService()

  constructor(
    private readonly repository: RedditRepository,
    private readonly client: RedditClient
  ) {}

  buildAuthUrl(userId: string, redirectTo?: string): string {
    const state = this.stateService.encode(userId, redirectTo)
    return this.client.buildAuthUrl(state)
  }

  async handleCallback(code: string, encodedState: string) {
    const state = this.stateService.decode(encodedState)

    try {
      const tokens = await this.client.exchangeCode(code)
      const accessToken = tokens.access_token
      const me = await this.client.getMe(accessToken)

      const tokenExpiresAt = new Date(Date.now() + tokens.expires_in * 1000)

      const connection = await this.repository.upsertConnection({
        userId: state.userId,
        redditUsername: me.name,
        encryptedToken: encryptToken(accessToken),
        encryptedRefreshToken: encryptToken(tokens.refresh_token),
        tokenExpiresAt,
        linkKarma: me.link_karma,
        commentKarma: me.comment_karma,
      })

      return {
        connected: true,
        userId: state.userId,
        redditUsername: me.name,
        connectionId: connection.id,
        redirectTo: state.redirectTo ?? '/settings/integrations',
      }
    } catch (error) {
      throw new Error(parseRedditError(error))
    }
  }
}
