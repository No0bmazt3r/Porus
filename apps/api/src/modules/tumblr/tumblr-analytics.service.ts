import { parseTumblrError } from './tumblr.error.js'
import { TumblrClient } from './tumblr.client.js'
import { TumblrRepository } from './tumblr.repository.js'
import { resolveAccessContext } from './tumblr-access.js'

export class TumblrAnalyticsService {
  constructor(
    private readonly repository: TumblrRepository,
    private readonly client: TumblrClient
  ) {}

  async getProfile(userId: string, tumblrUserName?: string) {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        userId,
        tumblrUserName
      )
      const info = await this.client.getUserInfo(accessToken)
      return {
        tumblrUserName: info.name,
        blogs: info.blogs,
        connectionId: connection.id,
      }
    } catch (error) {
      throw new Error(parseTumblrError(error))
    }
  }

  async refreshOverview(userId: string) {
    try {
      const { connection, accessToken } = await resolveAccessContext(this.repository, userId)
      const info = await this.client.getUserInfo(accessToken)
      await this.repository.createInsightSnapshot({
        connectionId: connection.id,
        scope: 'account',
        payload: {
          blogs: info.blogs,
          following: info.following,
          likes: info.likes,
        },
      })
    } catch {
      /* analytics are best-effort */
    }
  }

  async refreshPostInsights(_userId: string) {
    // Tumblr does not expose per-post engagement metrics via the public API.
    // Post notes are readable but not counted per post. Left as a stub; add if needed.
  }

  listConnections(userId: string) {
    return this.repository.listConnections(userId).then((rows) =>
      rows.map((c) => ({
        id: c.id,
        userId: c.userId,
        tumblrUserName: c.tumblrUserName,
        primaryBlogName: c.primaryBlogName,
        blogNames: c.blogNames,
        isPrimary: c.isPrimary,
        status: c.status,
        connectedAt: c.connectedAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
      }))
    )
  }

  async disconnectConnection(userId: string, tumblrUserName: string) {
    await this.repository.disconnectConnection(userId, tumblrUserName)
    return { userId, tumblrUserName, status: 'DISCONNECTED' as const }
  }

  async setPrimaryConnection(userId: string, tumblrUserName: string) {
    const conn = await this.repository.setPrimaryConnection(userId, tumblrUserName)
    return { userId, tumblrUserName, isPrimary: conn.isPrimary, status: conn.status }
  }
}
