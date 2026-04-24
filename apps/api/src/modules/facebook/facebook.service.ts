import { NotificationsRepository } from '../notifications/notifications.repository.js'
import { FacebookClient } from './facebook.client.js'
import { FacebookRepository } from './facebook.repository.js'
import { FacebookAuthService } from './facebook-auth.service.js'
import { FacebookAnalyticsService } from './facebook-analytics.service.js'
import { FacebookPublishingService } from './facebook-publishing.service.js'
import type { PostImageInput, PostTextInput } from './facebook.types.js'

export class FacebookService {
  private readonly authService: FacebookAuthService
  private readonly publishingService: FacebookPublishingService
  private readonly analyticsService: FacebookAnalyticsService
  private readonly notificationsRepo: NotificationsRepository

  constructor(
    repository: FacebookRepository,
    client: FacebookClient,
    notificationsRepo = new NotificationsRepository()
  ) {
    this.authService = new FacebookAuthService(repository, client)
    this.publishingService = new FacebookPublishingService(repository, client)
    this.analyticsService = new FacebookAnalyticsService(repository, client)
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
          title: 'Facebook connected',
          body: `Your Facebook page (${result.pageName}) has been connected successfully.`,
        })
        .catch(() => {/* non-critical */})
    }
    return result
  }

  postText(input: PostTextInput) {
    return this.publishingService.postText(input)
  }

  postImage(input: PostImageInput) {
    return this.publishingService.postImage(input)
  }

  getProfile(userId: string, pageId?: string) {
    return this.analyticsService.getProfile(userId, pageId)
  }

  listConnections(userId: string) {
    return this.analyticsService.listConnections(userId)
  }

  async disconnectConnection(userId: string, pageId: string) {
    const result = await this.analyticsService.disconnectConnection(userId, pageId)
    this.notificationsRepo
      .create({
        userId,
        type: 'SYSTEM',
        title: 'Facebook disconnected',
        body: 'Your Facebook page has been disconnected. Reconnect anytime from Settings → Integrations.',
      })
      .catch(() => {/* non-critical */})
    return result
  }

  setPrimaryConnection(userId: string, pageId: string) {
    return this.analyticsService.setPrimaryConnection(userId, pageId)
  }
}
