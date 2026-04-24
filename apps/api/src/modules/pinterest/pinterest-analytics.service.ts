import { parsePinterestError } from './pinterest.error.js'
import { PinterestClient } from './pinterest.client.js'
import { PinterestRepository } from './pinterest.repository.js'
import { resolveAccessContext } from './pinterest-access.js'

export class PinterestAnalyticsService {
  constructor(
    private readonly repository: PinterestRepository,
    private readonly client: PinterestClient
  ) {}

  async getProfile(userId: string, pinterestUserId?: string) {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        userId,
        pinterestUserId
      )
      const account = await this.client.getUserAccount(accessToken)
      return {
        username: account.username,
        pinterestUserId: account.id,
        followerCount: account.follower_count,
        followingCount: account.following_count,
        accountType: account.account_type,
        connectionId: connection.id,
      }
    } catch (error) {
      throw new Error(parsePinterestError(error))
    }
  }

  async refreshOverview(userId: string) {
    try {
      const { connection, accessToken } = await resolveAccessContext(this.repository, userId)
      const account = await this.client.getUserAccount(accessToken)
      await this.repository.createInsightSnapshot({
        connectionId: connection.id,
        scope: 'account',
        payload: {
          followerCount: account.follower_count,
          followingCount: account.following_count,
        },
      })
    } catch {
      /* best-effort */
    }
  }

  async refreshPostInsights(_userId: string) {
    // Per-pin analytics exist but require paid/business account access.
    // Left as a stub; implement against client.getPinAnalytics once access is confirmed.
  }

  listConnections(userId: string) {
    return this.repository.listConnections(userId).then((rows) =>
      rows.map((c) => ({
        id: c.id,
        userId: c.userId,
        pinterestUserId: c.pinterestUserId,
        pinterestUsername: c.pinterestUsername,
        followersCount: c.followersCount,
        isPrimary: c.isPrimary,
        status: c.status,
        connectedAt: c.connectedAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
      }))
    )
  }

  async disconnectConnection(userId: string, pinterestUserId: string) {
    await this.repository.disconnectConnection(userId, pinterestUserId)
    return { userId, pinterestUserId, status: 'DISCONNECTED' as const }
  }

  async setPrimaryConnection(userId: string, pinterestUserId: string) {
    const conn = await this.repository.setPrimaryConnection(userId, pinterestUserId)
    return { userId, pinterestUserId, isPrimary: conn.isPrimary, status: conn.status }
  }
}
