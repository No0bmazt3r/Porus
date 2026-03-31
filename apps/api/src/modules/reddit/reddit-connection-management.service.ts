import { RedditRepository } from './reddit.repository.js'

export class RedditConnectionManagementService {
  constructor(private readonly repository: RedditRepository) {}

  async listConnections(userId: string) {
    const connections = await this.repository.listConnections(userId)

    return connections.map((c) => ({
      id: c.id,
      userId: c.userId,
      redditUsername: c.redditUsername,
      linkKarma: c.linkKarma,
      commentKarma: c.commentKarma,
      isPrimary: c.isPrimary,
      status: c.status,
      connectedAt: c.connectedAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    }))
  }

  async disconnectConnection(userId: string, redditUsername: string) {
    await this.repository.disconnectConnection(userId, redditUsername)
    return { userId, redditUsername, status: 'DISCONNECTED' as const }
  }

  async setPrimaryConnection(userId: string, redditUsername: string) {
    const connection = await this.repository.setPrimaryConnection(userId, redditUsername)
    return {
      userId,
      redditUsername,
      isPrimary: connection.isPrimary,
      status: connection.status,
    }
  }
}
