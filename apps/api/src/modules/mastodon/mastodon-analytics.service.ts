import { parseMastodonError } from './mastodon.error.js'
import { MastodonClient } from './mastodon.client.js'
import { MastodonRepository } from './mastodon.repository.js'
import { MastodonConnectionManagementService } from './mastodon-connection-management.service.js'
import { MastodonAccountInsightsService } from './mastodon-account-insights.service.js'
import { MastodonPostInsightsService } from './mastodon-post-insights.service.js'
import { resolveAccessContext } from './mastodon-access.js'

export class MastodonAnalyticsService {
  private readonly connectionManagement: MastodonConnectionManagementService
  private readonly accountInsights: MastodonAccountInsightsService
  private readonly postInsights: MastodonPostInsightsService

  constructor(
    private readonly repository: MastodonRepository,
    private readonly client: MastodonClient
  ) {
    this.connectionManagement = new MastodonConnectionManagementService(repository)
    this.accountInsights = new MastodonAccountInsightsService(repository, client)
    this.postInsights = new MastodonPostInsightsService(repository, client)
  }

  async getProfile(userId: string, mastodonAccountId?: string) {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        userId,
        mastodonAccountId
      )

      const account = await this.client.verifyCredentials(connection.instanceUrl, accessToken)

      return {
        id: account.id,
        username: account.username,
        displayName: account.display_name,
        avatar: account.avatar,
        followersCount: account.followers_count,
        followingCount: account.following_count,
        statusesCount: account.statuses_count,
        instanceUrl: connection.instanceUrl,
      }
    } catch (error) {
      throw new Error(parseMastodonError(error))
    }
  }

  async refreshOverview(userId: string, range: '7days' | 'monthly') {
    await this.accountInsights.refreshOverview(userId, range)
  }

  async refreshPostInsights(userId: string) {
    await this.postInsights.refreshPostInsights(userId)
  }

  listConnections(userId: string) {
    return this.connectionManagement.listConnections(userId)
  }

  disconnectConnection(userId: string, mastodonAccountId: string, instanceUrl: string) {
    return this.connectionManagement.disconnectConnection(userId, mastodonAccountId, instanceUrl)
  }

  setPrimaryConnection(userId: string, mastodonAccountId: string, instanceUrl: string) {
    return this.connectionManagement.setPrimaryConnection(userId, mastodonAccountId, instanceUrl)
  }
}
