import { encryptToken } from '../../shared/security/token-cipher.js'
import { parseMastodonError } from './mastodon.error.js'
import { MastodonClient } from './mastodon.client.js'
import { MastodonRepository } from './mastodon.repository.js'
import { MastodonOauthStateService } from './mastodon-oauth-state.service.js'
import type { MastodonOauthState } from './mastodon.types.js'

export class MastodonAuthService {
  private readonly stateService = new MastodonOauthStateService()

  constructor(
    private readonly repository: MastodonRepository,
    private readonly client: MastodonClient
  ) {}

  async buildAuthUrl(userId: string, instanceUrl: string, redirectTo?: string): Promise<string> {
    try {
      const { clientId } = await this.client.registerApp(instanceUrl)
      const state = this.stateService.encode(userId, instanceUrl, redirectTo)
      return this.client.buildAuthUrl(instanceUrl, clientId, state)
    } catch (error) {
      throw new Error(parseMastodonError(error))
    }
  }

  async handleCallback(code: string, encodedState: string) {
    const state: MastodonOauthState = this.stateService.decode(encodedState)

    try {
      const { clientId, clientSecret } = await this.client.registerApp(state.instanceUrl)
      const accessToken = await this.client.exchangeCodeForToken({
        instanceUrl: state.instanceUrl,
        code,
        clientId,
        clientSecret,
      })

      const account = await this.client.verifyCredentials(state.instanceUrl, accessToken)

      const connection = await this.repository.upsertConnection({
        userId: state.userId,
        mastodonAccountId: account.id,
        instanceUrl: state.instanceUrl,
        encryptedToken: encryptToken(accessToken),
        username: account.username,
        displayName: account.display_name || undefined,
        followersCount: account.followers_count,
      })

      return {
        connected: true,
        userId: state.userId,
        mastodonAccountId: account.id,
        username: account.username,
        instanceUrl: state.instanceUrl,
        connectionId: connection.id,
        redirectTo: state.redirectTo ?? '/settings/integrations',
      }
    } catch (error) {
      throw new Error(parseMastodonError(error))
    }
  }
}
