import { parseRedditError } from './reddit.error.js'
import { RedditClient } from './reddit.client.js'
import { RedditRepository } from './reddit.repository.js'
import { resolveAccessContext } from './reddit-access.js'

export class RedditAccountInsightsService {
  constructor(
    private readonly repository: RedditRepository,
    private readonly client: RedditClient
  ) {}

  async refreshOverview(userId: string) {
    try {
      const connections = await this.repository.listConnections(userId)
      const connected = connections.filter((c) => c.status === 'CONNECTED')

      for (const connection of connected) {
        const { accessToken } = await resolveAccessContext(this.repository, userId, connection.redditUsername)
        const me = await this.client.getMe(accessToken)

        await this.repository.createInsightSnapshot({
          connectionId: connection.id,
          scope: 'account',
          payload: {
            linkKarma: me.link_karma,
            commentKarma: me.comment_karma,
            totalKarma: me.total_karma,
          },
        })
      }
    } catch (error) {
      throw new Error(parseRedditError(error))
    }
  }
}
