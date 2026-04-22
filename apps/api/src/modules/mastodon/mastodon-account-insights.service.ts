import { MastodonClient } from './mastodon.client.js'
import { MastodonRepository } from './mastodon.repository.js'
import { decryptToken } from '../../shared/security/token-cipher.js'

export class MastodonAccountInsightsService {
  constructor(
    private readonly repository: MastodonRepository,
    private readonly client: MastodonClient
  ) {}

  async refreshOverview(userId: string, range: '7days' | 'monthly') {
    const connections = await this.repository.listConnections(userId)
    const activeConnections = connections.filter((c) => c.status === 'CONNECTED')

    for (const connection of activeConnections) {
      try {
        const accessToken = decryptToken(connection.encryptedToken)
        const account = await this.client.verifyCredentials(connection.instanceUrl, accessToken)

        await this.repository.updateFollowerCount(connection.id, account.followers_count)

        await this.repository.createInsightSnapshot({
          connectionId: connection.id,
          scope: range,
          payload: {
            followersCount: account.followers_count,
            followingCount: account.following_count,
            statusesCount: account.statuses_count,
            fetchedAt: new Date().toISOString(),
          },
        })
      } catch {
        // Non-critical — continue with other connections
      }
    }
  }
}
