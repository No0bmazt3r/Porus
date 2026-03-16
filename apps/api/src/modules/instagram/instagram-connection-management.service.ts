import { env } from '../../shared/env.js'
import { decryptToken, encryptToken } from '../../shared/security/token-cipher.js'
import { parseInstagramError } from './instagram.error.js'
import { InstagramClient } from './instagram.client.js'
import { InstagramRepository } from './instagram.repository.js'
import { resolveAccessContext } from './instagram-access.js'

const appPublicUrl = (env.API_PUBLIC_URL ?? `http://localhost:${env.PORT}`).replace(
  /\/$/,
  ''
)

export class InstagramConnectionManagementService {
  constructor(
    private readonly repository: InstagramRepository,
    private readonly client: InstagramClient
  ) {}

  async refreshToken(userId: string, igUserId?: string) {
    try {
      const { connection, accessToken } = await resolveAccessContext(this.repository, userId, igUserId)
      const refreshToken = connection.encryptedUserToken
        ? decryptToken(connection.encryptedUserToken)
        : accessToken
      const refreshed = await this.client.refreshLongLivedToken(refreshToken)

      const userTokenExpiresAt = new Date(Date.now() + refreshed.expires_in * 1000)

      await this.repository.updateUserTokenByConnectionId({
        id: connection.id,
        encryptedUserToken: encryptToken(refreshed.access_token),
        userTokenExpiresAt,
        status: 'CONNECTED',
      })

      return {
        userId,
        igUserId: connection.igUserId,
        tokenExpiresAt: userTokenExpiresAt.toISOString(),
      }
    } catch (error) {
      throw new Error(parseInstagramError(error))
    }
  }

  async listConnections(userId: string) {
    const connections = await this.repository.listConnections(userId)

    return connections.map((connection) => ({
      id: connection.id,
      userId: connection.userId,
      igUserId: connection.igUserId,
      pageId: connection.pageId,
      pageName: connection.pageName,
      username: connection.username,
      name: connection.name,
      followersCount: connection.followersCount,
      isPrimary: connection.isPrimary,
      status: connection.status,
      connectedAt: connection.connectedAt.toISOString(),
      updatedAt: connection.updatedAt.toISOString(),
      reconnectUrl: `${appPublicUrl}/v1/integrations/instagram/auth-url?userId=${encodeURIComponent(
        connection.userId
      )}`,
    }))
  }

  async disconnectConnection(userId: string, igUserId: string) {
    await this.repository.disconnectConnection(userId, igUserId)

    return {
      userId,
      igUserId,
      status: 'DISCONNECTED' as const,
    }
  }

  async setPrimaryConnection(userId: string, igUserId: string) {
    const connection = await this.repository.setPrimaryConnection(userId, igUserId)

    return {
      userId,
      igUserId,
      isPrimary: connection.isPrimary,
      status: connection.status,
    }
  }
}