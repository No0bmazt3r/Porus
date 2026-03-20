import { InstagramClient } from './instagram.client.js'
import { InstagramConnectionManagementService } from './instagram-connection-management.service.js'
import { InstagramInsightsService } from './instagram-insights.service.js'
import { InstagramRepository } from './instagram.repository.js'
import { resolveAccessContext } from './instagram-access.js'

export class InstagramAnalyticsService {
  private readonly insightsService: InstagramInsightsService
  private readonly connectionManagementService: InstagramConnectionManagementService
  private readonly repository: InstagramRepository
  private readonly client: InstagramClient

  constructor(repository: InstagramRepository, client: InstagramClient) {
    this.repository = repository
    this.client = client
    this.insightsService = new InstagramInsightsService(repository, client)
    this.connectionManagementService = new InstagramConnectionManagementService(repository, client)
  }

  async getPostInsights(userId: string, igUserId: string | undefined, mediaId: string, mediaType = 'IMAGE') {
    return this.insightsService.getPostInsights(userId, igUserId, mediaId, mediaType)
  }

  async getAccountInsights(
    userId: string,
    igUserId: string | undefined,
    period: 'day' | 'week' | 'days_28' | 'month' | 'lifetime',
    since?: string,
    until?: string
  ) {
    return this.insightsService.getAccountInsights(userId, igUserId, period, since, until)
  }

  async getFollowerStats(userId: string, igUserId?: string) {
    return this.insightsService.getFollowerStats(userId, igUserId)
  }

  async refreshToken(userId: string, igUserId?: string) {
    return this.connectionManagementService.refreshToken(userId, igUserId)
  }

  async listConnections(userId: string) {
    return this.connectionManagementService.listConnections(userId)
  }

  async disconnectConnection(userId: string, igUserId: string) {
    return this.connectionManagementService.disconnectConnection(userId, igUserId)
  }

  async setPrimaryConnection(userId: string, igUserId: string) {
    return this.connectionManagementService.setPrimaryConnection(userId, igUserId)
  }

  async listRawConnections(userId: string) {
    return this.repository.listConnections(userId)
  }

  async listRecentMedia(userId: string, igUserId: string, limit = 20) {
    const { connection, accessToken } = await resolveAccessContext(this.repository, userId, igUserId)
    return this.client.listRecentMedia(connection.igUserId, accessToken, limit)
  }
}
