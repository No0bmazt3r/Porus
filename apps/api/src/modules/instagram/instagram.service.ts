import { InstagramClient } from './instagram.client.js'
import { InstagramRepository } from './instagram.repository.js'
import { InstagramAnalyticsService } from './instagram-analytics.service.js'
import { InstagramAuthService } from './instagram-auth.service.js'
import { InstagramPublishingService } from './instagram-publishing.service.js'
import {
  type PostCarouselInput,
  type PostImageInput,
  type PostVideoInput,
  type SchedulePostInput,
} from './instagram.types.js'

// Facade service kept for controller stability; delegates to focused services.
export class InstagramService {
  private readonly authService: InstagramAuthService
  private readonly publishingService: InstagramPublishingService
  private readonly analyticsService: InstagramAnalyticsService

  constructor(
    repository: InstagramRepository,
    client: InstagramClient
  ) {
    this.authService = new InstagramAuthService(repository, client)
    this.publishingService = new InstagramPublishingService(repository, client)
    this.analyticsService = new InstagramAnalyticsService(repository, client)
  }

  createAuthUrl(userId: string, redirectTo?: string) {
    return this.authService.createAuthUrl(userId, redirectTo)
  }

  handleCallback(code: string, encodedState: string) {
    return this.authService.handleCallback(code, encodedState)
  }

  postImage(input: PostImageInput) {
    return this.publishingService.postImage(input)
  }

  postVideo(input: PostVideoInput) {
    return this.publishingService.postVideo(input)
  }

  postCarousel(input: PostCarouselInput) {
    return this.publishingService.postCarousel(input)
  }

  schedulePost(input: SchedulePostInput) {
    return this.publishingService.schedulePost(input)
  }

  getPostInsights(userId: string, igUserId: string | undefined, mediaId: string, mediaType = 'IMAGE') {
    return this.analyticsService.getPostInsights(userId, igUserId, mediaId, mediaType)
  }

  getAccountInsights(
    userId: string,
    igUserId: string | undefined,
    period: 'day' | 'week' | 'days_28' | 'month' | 'lifetime',
    since?: string,
    until?: string
  ) {
    return this.analyticsService.getAccountInsights(userId, igUserId, period, since, until)
  }

  getFollowerStats(userId: string, igUserId?: string) {
    return this.analyticsService.getFollowerStats(userId, igUserId)
  }

  refreshToken(userId: string, igUserId?: string) {
    return this.analyticsService.refreshToken(userId, igUserId)
  }

  listConnections(userId: string) {
    return this.analyticsService.listConnections(userId)
  }

  disconnectConnection(userId: string, igUserId: string) {
    return this.analyticsService.disconnectConnection(userId, igUserId)
  }

  setPrimaryConnection(userId: string, igUserId: string) {
    return this.analyticsService.setPrimaryConnection(userId, igUserId)
  }

  getLastOauthDebug(userId: string) {
    return this.authService.getLastOauthDebug(userId)
  }
}
