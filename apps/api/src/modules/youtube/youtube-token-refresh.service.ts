import { encryptToken, decryptToken } from '../../shared/security/token-cipher.js'
import { runTokenRefreshSweep } from '../../shared/integrations/index.js'
import { YoutubeClient } from './youtube.client.js'
import { YoutubeRepository } from './youtube.repository.js'

export class YoutubeTokenRefreshService {
  private readonly client = new YoutubeClient()

  constructor(private readonly repository: YoutubeRepository) {}

  refreshExpiringTokens() {
    return runTokenRefreshSweep({
      findExpiring: () => this.repository.findConnectionsExpiringSoon(0.1),
      refreshOne: async (connection) => {
        const refreshToken = decryptToken(connection.encryptedRefreshToken)
        const tokens = await this.client.refreshAccessToken(refreshToken)
        await this.repository.updateToken({
          id: connection.id,
          encryptedToken: encryptToken(tokens.access_token),
          tokenExpiresAt: new Date(Date.now() + (tokens.expires_in ?? 3600) * 1000),
          status: 'CONNECTED',
        })
      },
      markFailed: async (c) => {
        await this.repository.updateStatus(c.id, 'REFRESH_FAILED')
      },
    })
  }
}
