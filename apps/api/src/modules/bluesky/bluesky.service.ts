import { BlueskyClient } from './bluesky.client.js'
import { BlueskyRepository } from './bluesky.repository.js'
import { BlueskyAuthService } from './bluesky-auth.service.js'
import { BlueskyPublishingService } from './bluesky-publishing.service.js'
import { BlueskyAnalyticsService } from './bluesky-analytics.service.js'
import { NotificationsRepository } from '../notifications/notifications.repository.js'
import type { ConnectInput, PostTextInput, PostImageInput } from './bluesky.types.js'

// Facade — controller talks only to this class.
export class BlueskyService {
  private readonly authService: BlueskyAuthService
  private readonly publishingService: BlueskyPublishingService
  private readonly analyticsService: BlueskyAnalyticsService
  private readonly notificationsRepo: NotificationsRepository

  constructor(
    repository: BlueskyRepository,
    client: BlueskyClient,
    notificationsRepo = new NotificationsRepository()
  ) {
    this.authService = new BlueskyAuthService(repository, client)
    this.publishingService = new BlueskyPublishingService(repository, client)
    this.analyticsService = new BlueskyAnalyticsService(repository, client)
    this.notificationsRepo = notificationsRepo
  }

  async connect(input: ConnectInput) {
    const result = await this.authService.connect(input)

    if (result.connected) {
      this.notificationsRepo
        .create({
          userId: result.userId,
          type: 'SYSTEM',
          title: 'Bluesky connected',
          body: `Your Bluesky account (@${result.handle}) has been connected successfully.`,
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

  getProfile(userId: string, bskyDid?: string) {
    return this.analyticsService.getProfile(userId, bskyDid)
  }

  listConnections(userId: string) {
    return this.analyticsService.listConnections(userId)
  }

  refreshToken(userId: string, bskyDid?: string) {
    return this.analyticsService.refreshToken(userId, bskyDid)
  }

  async disconnectConnection(userId: string, bskyDid: string) {
    const result = await this.analyticsService.disconnectConnection(userId, bskyDid)

    this.notificationsRepo
      .create({
        userId,
        type: 'SYSTEM',
        title: 'Bluesky disconnected',
        body: `Your Bluesky account (${bskyDid}) has been disconnected. Reconnect anytime from Settings → Integrations.`,
      })
      .catch(() => {/* non-critical */})

    return result
  }

  setPrimaryConnection(userId: string, bskyDid: string) {
    return this.analyticsService.setPrimaryConnection(userId, bskyDid)
  }
}
