import { InstagramClient } from './instagram.client.js'
import { InstagramRepository } from './instagram.repository.js'
import { InstagramAnalyticsService } from './instagram-analytics.service.js'
import { InstagramAuthService } from './instagram-auth.service.js'
import { InstagramPublishingService } from './instagram-publishing.service.js'
import { NotificationsRepository } from '../notifications/notifications.repository.js'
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
  private readonly notificationsRepo: NotificationsRepository

  constructor(
    repository: InstagramRepository,
    client: InstagramClient,
    notificationsRepo = new NotificationsRepository()
  ) {
    this.authService = new InstagramAuthService(repository, client)
    this.publishingService = new InstagramPublishingService(repository, client)
    this.analyticsService = new InstagramAnalyticsService(repository, client)
    this.notificationsRepo = notificationsRepo
  }

  createAuthUrl(userId: string, redirectTo?: string) {
    return this.authService.createAuthUrl(userId, redirectTo)
  }

  async handleCallback(code: string, encodedState: string) {
    const result = await this.authService.handleCallback(code, encodedState)

    if (result.connected && result.connections.length > 0) {
      const names = result.connections
        .map((c) => c.pageName ?? c.igUserId)
        .join(', ')
      this.notificationsRepo.create({
        userId: result.userId,
        type: 'SYSTEM',
        title: 'Instagram connected',
        body: `Your Instagram account${result.connections.length > 1 ? 's' : ''} (${names}) ${result.connections.length > 1 ? 'have' : 'has'} been connected successfully.`,
      }).catch(() => {/* non-critical */})
    }

    return result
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

  async disconnectConnection(userId: string, igUserId: string) {
    const result = await this.analyticsService.disconnectConnection(userId, igUserId)

    this.notificationsRepo.create({
      userId,
      type: 'SYSTEM',
      title: 'Instagram disconnected',
      body: `Your Instagram account (${igUserId}) has been disconnected. Reconnect anytime from Settings → Integrations.`,
    }).catch(() => {/* non-critical */})

    return result
  }

  setPrimaryConnection(userId: string, igUserId: string) {
    return this.analyticsService.setPrimaryConnection(userId, igUserId)
  }

  getLastOauthDebug(userId: string) {
    return this.authService.getLastOauthDebug(userId)
  }
}
