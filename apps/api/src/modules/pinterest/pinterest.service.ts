import { NotificationsRepository } from '../notifications/notifications.repository.js'
import { PinterestClient } from './pinterest.client.js'
import { PinterestRepository } from './pinterest.repository.js'
import { PinterestAuthService } from './pinterest-auth.service.js'
import { PinterestAnalyticsService } from './pinterest-analytics.service.js'
import { PinterestPublishingService } from './pinterest-publishing.service.js'
import type { PostImageInput } from './pinterest.types.js'

export class PinterestService {
  private readonly authService: PinterestAuthService
  private readonly publishingService: PinterestPublishingService
  private readonly analyticsService: PinterestAnalyticsService
  private readonly notificationsRepo: NotificationsRepository

  constructor(
    repository: PinterestRepository,
    client: PinterestClient,
    notificationsRepo = new NotificationsRepository()
  ) {
    this.authService = new PinterestAuthService(repository, client)
    this.publishingService = new PinterestPublishingService(repository, client)
    this.analyticsService = new PinterestAnalyticsService(repository, client)
    this.notificationsRepo = notificationsRepo
  }

  buildAuthUrl(userId: string, redirectTo?: string) {
    return this.authService.buildAuthUrl(userId, redirectTo)
  }

  async handleCallback(code: string, state: string) {
    const result = await this.authService.handleCallback(code, state)
    if (result.connected) {
      this.notificationsRepo
        .create({
          userId: result.userId,
          type: 'SYSTEM',
          title: 'Pinterest connected',
          body: `Your Pinterest account (@${result.pinterestUsername}) has been connected successfully.`,
        })
        .catch(() => {/* non-critical */})
    }
    return result
  }

  postImage(input: PostImageInput) {
    return this.publishingService.postImage(input)
  }

  getProfile(userId: string, pinterestUserId?: string) {
    return this.analyticsService.getProfile(userId, pinterestUserId)
  }

  listConnections(userId: string) {
    return this.analyticsService.listConnections(userId)
  }

  async disconnectConnection(userId: string, pinterestUserId: string) {
    const result = await this.analyticsService.disconnectConnection(userId, pinterestUserId)
    this.notificationsRepo
      .create({
        userId,
        type: 'SYSTEM',
        title: 'Pinterest disconnected',
        body: 'Your Pinterest account has been disconnected. Reconnect anytime from Settings → Integrations.',
      })
      .catch(() => {/* non-critical */})
    return result
  }

  setPrimaryConnection(userId: string, pinterestUserId: string) {
    return this.analyticsService.setPrimaryConnection(userId, pinterestUserId)
  }
}
