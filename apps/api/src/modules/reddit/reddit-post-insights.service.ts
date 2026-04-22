import { parseRedditError } from './reddit.error.js'
import { RedditClient } from './reddit.client.js'
import { RedditRepository } from './reddit.repository.js'
import { resolveAccessContext } from './reddit-access.js'

export class RedditPostInsightsService {
  constructor(
    private readonly repository: RedditRepository,
    private readonly client: RedditClient
  ) {}

  async refreshPostInsights(userId: string) {
    try {
      const connections = await this.repository.listConnections(userId)
      const connected = connections.filter((c) => c.status === 'CONNECTED')

      for (const connection of connected) {
        const { accessToken } = await resolveAccessContext(this.repository, userId, connection.redditUsername)

        // Get recent posts for this connection
        const posts = await (async () => {
          const prisma = await import('../../shared/prisma.js').then((m) => m.prisma)
          return prisma.redditPost.findMany({
            where: { connectionId: connection.id, status: 'POSTED', redditPostId: { not: null } },
            orderBy: { postedAt: 'desc' },
            take: 10,
          })
        })()

        for (const post of posts) {
          if (!post.redditPostId) continue

          try {
            const insights = await this.client.getPost(accessToken, post.redditPostId)

            await this.repository.createInsightSnapshot({
              connectionId: connection.id,
              mediaId: post.redditPostId,
              scope: 'post',
              payload: {
                score: insights.score,
                upvoteRatio: insights.upvote_ratio,
                numComments: insights.num_comments,
                ups: insights.ups,
              },
            })
          } catch {
            // Skip failed post insights — non-critical
          }
        }
      }
    } catch (error) {
      throw new Error(parseRedditError(error))
    }
  }
}
