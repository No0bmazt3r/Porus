import { MastodonRepository } from './mastodon.repository.js'

export class MastodonConnectionManagementService {
  constructor(private readonly repository: MastodonRepository) {}

  async listConnections(userId: string) {
    const connections = await this.repository.listConnections(userId)

    return connections.map((c) => ({
      id: c.id,
      userId: c.userId,
      mastodonAccountId: c.mastodonAccountId,
      instanceUrl: c.instanceUrl,
      username: c.username,
      displayName: c.displayName,
      followersCount: c.followersCount,
      isPrimary: c.isPrimary,
      status: c.status,
      connectedAt: c.connectedAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    }))
  }

  async disconnectConnection(userId: string, mastodonAccountId: string, instanceUrl: string) {
    await this.repository.disconnectConnection(userId, mastodonAccountId, instanceUrl)
    return { userId, mastodonAccountId, instanceUrl, status: 'DISCONNECTED' as const }
  }

  async setPrimaryConnection(userId: string, mastodonAccountId: string, instanceUrl: string) {
    const connection = await this.repository.setPrimaryConnection(userId, mastodonAccountId, instanceUrl)
    return {
      userId,
      mastodonAccountId,
      instanceUrl,
      isPrimary: connection.isPrimary,
      status: connection.status,
    }
  }
}
