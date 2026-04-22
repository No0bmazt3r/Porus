import { MastodonClient } from './mastodon.client.js'
import { MastodonRepository } from './mastodon.repository.js'
import { MastodonAuthService } from './mastodon-auth.service.js'
import { MastodonPublishingService } from './mastodon-publishing.service.js'
import { MastodonAnalyticsService } from './mastodon-analytics.service.js'
import { NotificationsRepository } from '../notifications/notifications.repository.js'
import type { PostTextInput, PostImageInput } from './mastodon.types.js'

// Facade — controller talks only to this class.
export class MastodonService {
  private readonly authService: MastodonAuthService
  private readonly publishingService: MastodonPublishingService
  private readonly analyticsService: MastodonAnalyticsService
  private readonly notificationsRepo: NotificationsRepository

  constructor(
    repository: MastodonRepository,
    client: MastodonClient,
    notificationsRepo = new NotificationsRepository()
  ) {
    this.authService = new MastodonAuthService(repository, client)
    this.publishingService = new MastodonPublishingService(repository, client)
    this.analyticsService = new MastodonAnalyticsService(repository, client)
    this.notificationsRepo = notificationsRepo
  }

  buildAuthUrl(userId: string, instanceUrl: string, redirectTo?: string) {
    return this.authService.buildAuthUrl(userId, instanceUrl, redirectTo)
  }

  async handleCallback(code: string, state: string) {
    const result = await this.authService.handleCallback(code, state)

    if (result.connected) {
      this.notificationsRepo
        .create({
          userId: result.userId,
          type: 'SYSTEM',
          title: 'Mastodon connected',
          body: `Your Mastodon account (@${result.username}@${result.instanceUrl}) has been connected successfully.`,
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

  getProfile(userId: string, mastodonAccountId?: string) {
    return this.analyticsService.getProfile(userId, mastodonAccountId)
  }

  listConnections(userId: string) {
    return this.analyticsService.listConnections(userId)
  }

  async disconnectConnection(userId: string, mastodonAccountId: string, instanceUrl: string) {
    const result = await this.analyticsService.disconnectConnection(userId, mastodonAccountId, instanceUrl)

    this.notificationsRepo
      .create({
        userId,
        type: 'SYSTEM',
        title: 'Mastodon disconnected',
        body: `Your Mastodon account (@${mastodonAccountId}@${instanceUrl}) has been disconnected. Reconnect anytime from Settings → Integrations.`,
      })
      .catch(() => {/* non-critical */})

    return result
  }

  setPrimaryConnection(userId: string, mastodonAccountId: string, instanceUrl: string) {
    return this.analyticsService.setPrimaryConnection(userId, mastodonAccountId, instanceUrl)
  }
}
