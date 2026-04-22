import { parseRedditError } from './reddit.error.js'
import { RedditClient } from './reddit.client.js'
import { RedditRepository } from './reddit.repository.js'
import { RedditConnectionManagementService } from './reddit-connection-management.service.js'
import { RedditAccountInsightsService } from './reddit-account-insights.service.js'
import { RedditPostInsightsService } from './reddit-post-insights.service.js'
import { resolveAccessContext } from './reddit-access.js'

export class RedditAnalyticsService {
  private readonly connectionManagement: RedditConnectionManagementService
  private readonly accountInsights: RedditAccountInsightsService
  private readonly postInsights: RedditPostInsightsService

  constructor(
    private readonly repository: RedditRepository,
    private readonly client: RedditClient
  ) {
    this.connectionManagement = new RedditConnectionManagementService(repository)
    this.accountInsights = new RedditAccountInsightsService(repository, client)
    this.postInsights = new RedditPostInsightsService(repository, client)
  }

  async getProfile(userId: string, redditUsername?: string) {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        userId,
        redditUsername
      )

      const me = await this.client.getMe(accessToken)

      return {
        username: me.name,
        linkKarma: me.link_karma,
        commentKarma: me.comment_karma,
        totalKarma: me.total_karma,
        connectionId: connection.id,
      }
    } catch (error) {
      throw new Error(parseRedditError(error))
    }
  }

  async refreshOverview(userId: string) {
    await this.accountInsights.refreshOverview(userId)
  }

  async refreshPostInsights(userId: string) {
    await this.postInsights.refreshPostInsights(userId)
  }

  listConnections(userId: string) {
    return this.connectionManagement.listConnections(userId)
  }

  disconnectConnection(userId: string, redditUsername: string) {
    return this.connectionManagement.disconnectConnection(userId, redditUsername)
  }

  setPrimaryConnection(userId: string, redditUsername: string) {
    return this.connectionManagement.setPrimaryConnection(userId, redditUsername)
  }
}
