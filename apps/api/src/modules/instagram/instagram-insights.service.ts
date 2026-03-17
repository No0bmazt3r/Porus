import { InstagramClient } from './instagram.client.js'
import { InstagramAccountInsightsService } from './instagram-account-insights.service.js'
import { InstagramFollowerInsightsService } from './instagram-follower-insights.service.js'
import { InstagramPostInsightsService } from './instagram-post-insights.service.js'
import { InstagramRepository } from './instagram.repository.js'

export class InstagramInsightsService {
  private readonly postInsightsService: InstagramPostInsightsService
  private readonly accountInsightsService: InstagramAccountInsightsService
  private readonly followerInsightsService: InstagramFollowerInsightsService

  constructor(repository: InstagramRepository, client: InstagramClient) {
    this.postInsightsService = new InstagramPostInsightsService(repository, client)
    this.accountInsightsService = new InstagramAccountInsightsService(repository, client)
    this.followerInsightsService = new InstagramFollowerInsightsService(repository, client)
  }

  async getPostInsights(userId: string, igUserId: string | undefined, mediaId: string, mediaType = 'IMAGE') {
    return this.postInsightsService.getPostInsights(userId, igUserId, mediaId, mediaType)
  }

  async getAccountInsights(
    userId: string,
    igUserId: string | undefined,
    period: 'day' | 'week' | 'days_28' | 'month' | 'lifetime',
    since?: string,
    until?: string
  ) {
    return this.accountInsightsService.getAccountInsights(userId, igUserId, period, since, until)
  }

  async getFollowerStats(userId: string, igUserId?: string) {
    return this.followerInsightsService.getFollowerStats(userId, igUserId)
  }
}