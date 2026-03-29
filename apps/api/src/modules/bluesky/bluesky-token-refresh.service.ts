import { encryptToken } from '../../shared/security/token-cipher.js'
import { BlueskyClient } from './bluesky.client.js'
import { BlueskyRepository } from './bluesky.repository.js'
import { BSKY_SERVICE_URL } from './bluesky-api.constants.js'

const REFRESH_THRESHOLD_DAYS = 7

export class BlueskyTokenRefreshService {
  constructor(
    private readonly repository: BlueskyRepository,
    private readonly client: BlueskyClient
  ) {}

  async refreshExpiringTokens(withinDays = REFRESH_THRESHOLD_DAYS) {
    const connections = await this.repository.findConnectionsExpiringSoon(withinDays)

    const results = await Promise.allSettled(
      connections.map((c) => this.refreshConnection(c))
    )

    return {
      checked: connections.length,
      refreshed: results.filter((r) => r.status === 'fulfilled').length,
      failed: results.filter((r) => r.status === 'rejected').length,
    }
  }

  private async refreshConnection(
    connection: Awaited<ReturnType<BlueskyRepository['findConnectionsExpiringSoon']>>[number]
  ) {
    if (!connection.encryptedRefreshToken) return

    const { decryptToken } = await import('../../shared/security/token-cipher.js')

    try {
      const refreshJwt = decryptToken(connection.encryptedRefreshToken)
      const session = await this.client.refreshSession(refreshJwt, BSKY_SERVICE_URL)

      const tokenExpiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000)

      await this.repository.updateTokensByConnectionId({
        id: connection.id,
        encryptedToken: encryptToken(session.accessJwt),
        encryptedRefreshToken: encryptToken(session.refreshJwt),
        tokenExpiresAt,
        status: 'CONNECTED',
      })
    } catch {
      const nextStatus =
        connection.tokenExpiresAt && connection.tokenExpiresAt.getTime() <= Date.now()
          ? 'TOKEN_EXPIRED'
          : 'REFRESH_FAILED'

      await this.repository.updateStatusByConnectionId(connection.id, nextStatus)
    }
  }
}
