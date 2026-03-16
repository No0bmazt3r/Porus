import { decryptToken, encryptToken } from '../../shared/security/token-cipher.js'
import { InstagramClient } from './instagram.client.js'
import { InstagramRepository } from './instagram.repository.js'

const REFRESH_THRESHOLD_DAYS = 10

export class InstagramTokenRefreshService {
  constructor(
    private readonly repository: InstagramRepository,
    private readonly client: InstagramClient
  ) {}

  async refreshExpiringTokens(withinDays = REFRESH_THRESHOLD_DAYS) {
    const connections = await this.repository.findConnectionsExpiringSoon(withinDays)

    const results = await Promise.allSettled(
      connections.map((connection) => this.refreshConnection(connection))
    )

    return {
      checked: connections.length,
      refreshed: results.filter((result) => result.status === 'fulfilled').length,
      failed: results.filter((result) => result.status === 'rejected').length,
    }
  }

  private async refreshConnection(
    connection: Awaited<ReturnType<InstagramRepository['findConnectionsExpiringSoon']>>[number]
  ) {
    if (!connection.encryptedUserToken) {
      return
    }

    try {
      const refreshed = await this.client.refreshLongLivedToken(
        decryptToken(connection.encryptedUserToken)
      )
      const userTokenExpiresAt = new Date(Date.now() + refreshed.expires_in * 1000)

      await this.repository.updateUserTokenByConnectionId({
        id: connection.id,
        encryptedUserToken: encryptToken(refreshed.access_token),
        userTokenExpiresAt,
        status: 'CONNECTED',
      })
    } catch (error) {
      const nextStatus =
        connection.userTokenExpiresAt && connection.userTokenExpiresAt.getTime() <= Date.now()
          ? 'TOKEN_EXPIRED'
          : 'REFRESH_FAILED'

      await this.repository.updateStatusByConnectionId(connection.id, nextStatus)
      throw error
    }
  }
}