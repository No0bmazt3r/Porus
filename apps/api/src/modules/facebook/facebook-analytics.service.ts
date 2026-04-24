import { parseFacebookError } from './facebook.error.js'
import { FacebookClient } from './facebook.client.js'
import { FacebookRepository } from './facebook.repository.js'
import { resolveAccessContext } from './facebook-access.js'

export class FacebookAnalyticsService {
  constructor(
    private readonly repository: FacebookRepository,
    private readonly client: FacebookClient
  ) {}

  async getProfile(userId: string, pageId?: string) {
    try {
      const { connection } = await resolveAccessContext(this.repository, userId, pageId)
      return {
        pageId: connection.pageId,
        pageName: connection.pageName,
        followersCount: connection.followersCount,
        connectionId: connection.id,
      }
    } catch (error) {
      throw new Error(parseFacebookError(error))
    }
  }

  async refreshOverview(userId: string) {
    try {
      const { connection, pageAccessToken } = await resolveAccessContext(this.repository, userId)
      const insights = await this.client.getPageInsights(pageAccessToken, connection.pageId)
      await this.repository.createInsightSnapshot({
        connectionId: connection.id,
        scope: 'account',
        payload: insights as object,
      })
    } catch {
      /* best-effort */
    }
  }

  async refreshPostInsights(_userId: string) {
    // Per-post insights require additional permissions and per-post fetches.
    // Stub — implement once publishing is fully validated end-to-end.
  }

  listConnections(userId: string) {
    return this.repository.listConnections(userId).then((rows) =>
      rows.map((c) => ({
        id: c.id,
        userId: c.userId,
        pageId: c.pageId,
        pageName: c.pageName,
        followersCount: c.followersCount,
        isPrimary: c.isPrimary,
        status: c.status,
        connectedAt: c.connectedAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
      }))
    )
  }

  async disconnectConnection(userId: string, pageId: string) {
    await this.repository.disconnectConnection(userId, pageId)
    return { userId, pageId, status: 'DISCONNECTED' as const }
  }

  async setPrimaryConnection(userId: string, pageId: string) {
    const conn = await this.repository.setPrimaryConnection(userId, pageId)
    return { userId, pageId, isPrimary: conn.isPrimary, status: conn.status }
  }
}
