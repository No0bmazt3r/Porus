import { encryptToken, decryptToken } from '../../shared/security/token-cipher.js'
import { RedditRepository } from './reddit.repository.js'
import { RedditAuthApiClient } from './reddit-auth-api.client.js'

export class RedditTokenRefreshService {
  private readonly authClient = new RedditAuthApiClient()

  constructor(private readonly repository: RedditRepository) {}

  async refreshExpiringTokens() {
    // 0.1 days ≈ 6 minutes — catch tokens expiring within the next 6 minutes
    const expiring = await this.repository.findConnectionsExpiringSoon(0.1)

    let refreshed = 0
    let failed = 0

    for (const connection of expiring) {
      try {
        const refreshToken = decryptToken(connection.encryptedRefreshToken)
        const { access_token, expires_in } = await this.authClient.refreshAccessToken(refreshToken)

        await this.repository.updateToken({
          id: connection.id,
          encryptedToken: encryptToken(access_token),
          tokenExpiresAt: new Date(Date.now() + expires_in * 1000),
          status: 'CONNECTED',
        })

        refreshed++
      } catch {
        await this.repository.updateStatus(connection.id, 'REFRESH_FAILED').catch(() => {})
        failed++
      }
    }

    return { checked: expiring.length, refreshed, failed }
  }
}
