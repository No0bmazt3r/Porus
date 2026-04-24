import { encryptToken, decryptToken } from '../../shared/security/token-cipher.js'
import { runTokenRefreshSweep } from '../../shared/integrations/index.js'
import { PinterestClient } from './pinterest.client.js'
import { PinterestRepository } from './pinterest.repository.js'

export class PinterestTokenRefreshService {
  private readonly client = new PinterestClient()

  constructor(private readonly repository: PinterestRepository) {}

  refreshExpiringTokens() {
    return runTokenRefreshSweep({
      findExpiring: () => this.repository.findConnectionsExpiringSoon(2),
      refreshOne: async (connection) => {
        const refreshToken = decryptToken(connection.encryptedRefreshToken)
        const tokens = await this.client.refreshAccessToken(refreshToken)
        await this.repository.updateToken({
          id: connection.id,
          encryptedToken: encryptToken(tokens.access_token),
          tokenExpiresAt: new Date(Date.now() + (tokens.expires_in ?? 30 * 24 * 3600) * 1000),
          status: 'CONNECTED',
        })
      },
      markFailed: async (c) => {
        await this.repository.updateStatus(c.id, 'REFRESH_FAILED')
      },
    })
  }
}
