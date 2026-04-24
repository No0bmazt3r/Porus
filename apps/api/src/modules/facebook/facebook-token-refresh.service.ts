import { encryptToken, decryptToken } from '../../shared/security/token-cipher.js'
import { runTokenRefreshSweep } from '../../shared/integrations/index.js'
import { FacebookClient } from './facebook.client.js'
import { FacebookRepository } from './facebook.repository.js'

export class FacebookTokenRefreshService {
  private readonly client = new FacebookClient()

  constructor(private readonly repository: FacebookRepository) {}

  refreshExpiringTokens() {
    return runTokenRefreshSweep({
      findExpiring: () => this.repository.findConnectionsExpiringSoon(7),
      refreshOne: async (connection) => {
        if (!connection.encryptedUserToken) {
          throw new Error('No user token stored to refresh page token from')
        }
        const userToken = decryptToken(connection.encryptedUserToken)
        // Refresh the long-lived user token (idempotent on FB's side within the expiry window)
        const refreshed = await this.client.getLongLivedUserToken(userToken)
        // Re-list pages and pick the same page's fresh access_token
        const pages = await this.client.listUserPages(refreshed.access_token)
        const match = pages.find((p) => p.id === connection.pageId)
        if (!match) {
          throw new Error('Page no longer visible under the user token')
        }
        await this.repository.updateToken({
          id: connection.id,
          encryptedToken: encryptToken(match.access_token),
          tokenExpiresAt: undefined,
          status: 'CONNECTED',
        })
      },
      markFailed: async (c) => {
        await this.repository.updateStatus(c.id, 'REFRESH_FAILED')
      },
    })
  }
}
