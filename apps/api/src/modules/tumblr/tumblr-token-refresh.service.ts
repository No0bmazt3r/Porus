import { encryptToken, decryptToken } from '../../shared/security/token-cipher.js'
import { runTokenRefreshSweep } from '../../shared/integrations/index.js'
import { TumblrClient } from './tumblr.client.js'
import { TumblrRepository } from './tumblr.repository.js'

export class TumblrTokenRefreshService {
  private readonly client = new TumblrClient()

  constructor(private readonly repository: TumblrRepository) {}

  refreshExpiringTokens() {
    return runTokenRefreshSweep({
      findExpiring: () => this.repository.findConnectionsExpiringSoon(0.5),
      refreshOne: async (connection) => {
        if (!connection.encryptedRefreshToken) {
          throw new Error('No refresh token stored')
        }
        const refreshToken = decryptToken(connection.encryptedRefreshToken)
        const tokens = await this.client.refreshAccessToken(refreshToken)
        await this.repository.updateToken({
          id: connection.id,
          encryptedToken: encryptToken(tokens.access_token),
          tokenExpiresAt: tokens.expires_in
            ? new Date(Date.now() + tokens.expires_in * 1000)
            : undefined,
          status: 'CONNECTED',
        })
      },
      markFailed: async (connection) => {
        await this.repository.updateStatus(connection.id, 'REFRESH_FAILED')
      },
    })
  }
}
