import { MastodonClient } from './mastodon.client.js'
import { MastodonRepository } from './mastodon.repository.js'
import { decryptToken } from '../../shared/security/token-cipher.js'
import { prisma } from '../../shared/prisma.js'

export class MastodonPostInsightsService {
  constructor(
    private readonly repository: MastodonRepository,
    private readonly client: MastodonClient
  ) {}

  async refreshPostInsights(userId: string) {
    const connections = await this.repository.listConnections(userId)
    const activeConnections = connections.filter((c) => c.status === 'CONNECTED')

    for (const connection of activeConnections) {
      try {
        const accessToken = decryptToken(connection.encryptedToken)

        // Fetch recent posts for this connection
        const posts = await prisma.mastodonPost.findMany({
          where: {
            connectionId: connection.id,
            status: 'POSTED',
            mastodonStatusId: { not: null },
          },
          orderBy: { postedAt: 'desc' },
          take: 20,
        })

        for (const post of posts) {
          if (!post.mastodonStatusId) continue

          try {
            const status = await this.client.getStatus(
              connection.instanceUrl,
              accessToken,
              post.mastodonStatusId
            )

            await this.repository.createInsightSnapshot({
              connectionId: connection.id,
              mediaId: post.mastodonStatusId,
              scope: 'post',
              payload: {
                statusId: status.id,
                repliesCount: status.replies_count,
                reblogsCount: status.reblogs_count,
                favouritesCount: status.favourites_count,
                fetchedAt: new Date().toISOString(),
              },
            })
          } catch {
            // Non-critical — continue with other posts
          }
        }
      } catch {
        // Non-critical — continue with other connections
      }
    }
  }
}
