import { NotificationsRepository } from '../notifications/notifications.repository.js'
import { TumblrClient } from './tumblr.client.js'
import { TumblrRepository } from './tumblr.repository.js'
import { TumblrAuthService } from './tumblr-auth.service.js'
import { TumblrAnalyticsService } from './tumblr-analytics.service.js'
import { TumblrPublishingService } from './tumblr-publishing.service.js'
import type { PostImageInput, PostTextInput } from './tumblr.types.js'

export class TumblrService {
  private readonly authService: TumblrAuthService
  private readonly publishingService: TumblrPublishingService
  private readonly analyticsService: TumblrAnalyticsService
  private readonly notificationsRepo: NotificationsRepository

  constructor(
    repository: TumblrRepository,
    client: TumblrClient,
    notificationsRepo = new NotificationsRepository()
  ) {
    this.authService = new TumblrAuthService(repository, client)
    this.publishingService = new TumblrPublishingService(repository, client)
    this.analyticsService = new TumblrAnalyticsService(repository, client)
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
          title: 'Tumblr connected',
          body: `Your Tumblr account (${result.tumblrUserName}) has been connected successfully.`,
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

  getProfile(userId: string, tumblrUserName?: string) {
    return this.analyticsService.getProfile(userId, tumblrUserName)
  }

  listConnections(userId: string) {
    return this.analyticsService.listConnections(userId)
  }

  async disconnectConnection(userId: string, tumblrUserName: string) {
    const result = await this.analyticsService.disconnectConnection(userId, tumblrUserName)
    this.notificationsRepo
      .create({
        userId,
        type: 'SYSTEM',
        title: 'Tumblr disconnected',
        body: `Your Tumblr account (${tumblrUserName}) has been disconnected. Reconnect anytime from Settings → Integrations.`,
      })
      .catch(() => {/* non-critical */})
    return result
  }

  setPrimaryConnection(userId: string, tumblrUserName: string) {
    return this.analyticsService.setPrimaryConnection(userId, tumblrUserName)
  }
}
