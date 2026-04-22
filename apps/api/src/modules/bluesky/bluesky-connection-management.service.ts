import { encryptToken } from '../../shared/security/token-cipher.js'
import { parseBlueskyError } from './bluesky.error.js'
import { BlueskyClient } from './bluesky.client.js'
import { BlueskyRepository } from './bluesky.repository.js'
import { BSKY_SERVICE_URL } from './bluesky-api.constants.js'

export class BlueskyConnectionManagementService {
  constructor(
    private readonly repository: BlueskyRepository,
    private readonly client: BlueskyClient
  ) {}

  async refreshToken(userId: string, bskyDid?: string) {
    try {
      const connection = bskyDid
        ? await this.repository.getConnection(userId, bskyDid)
        : await this.repository.getPrimaryConnection(userId)

      if (!connection) throw new Error('No active Bluesky connection found')
      if (!connection.encryptedRefreshToken) throw new Error('No refresh token available')

      const { decryptToken } = await import('../../shared/security/token-cipher.js')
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

      return {
        userId,
        bskyDid: connection.bskyDid,
        tokenExpiresAt: tokenExpiresAt.toISOString(),
      }
    } catch (error) {
      throw new Error(parseBlueskyError(error))
    }
  }

  async listConnections(userId: string) {
    const connections = await this.repository.listConnections(userId)

    return connections.map((c) => ({
      id: c.id,
      userId: c.userId,
      bskyDid: c.bskyDid,
      handle: c.handle,
      followersCount: c.followersCount,
      isPrimary: c.isPrimary,
      status: c.status,
      connectedAt: c.connectedAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    }))
  }

  async disconnectConnection(userId: string, bskyDid: string) {
    await this.repository.disconnectConnection(userId, bskyDid)
    return { userId, bskyDid, status: 'DISCONNECTED' as const }
  }

  async setPrimaryConnection(userId: string, bskyDid: string) {
    const connection = await this.repository.setPrimaryConnection(userId, bskyDid)
    return { userId, bskyDid, isPrimary: connection.isPrimary, status: connection.status }
  }
}
