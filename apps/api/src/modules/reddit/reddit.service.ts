import { RedditClient } from './reddit.client.js'
import { RedditRepository } from './reddit.repository.js'
import { RedditAuthService } from './reddit-auth.service.js'
import { RedditPublishingService } from './reddit-publishing.service.js'
import { RedditAnalyticsService } from './reddit-analytics.service.js'
import { NotificationsRepository } from '../notifications/notifications.repository.js'
import type { PostTextInput, PostLinkInput, PostImageInput } from './reddit.types.js'

// Facade — controller talks only to this class.
export class RedditService {
  private readonly authService: RedditAuthService
  private readonly publishingService: RedditPublishingService
  private readonly analyticsService: RedditAnalyticsService
  private readonly notificationsRepo: NotificationsRepository

  constructor(
    repository: RedditRepository,
    client: RedditClient,
    notificationsRepo = new NotificationsRepository()
  ) {
    this.authService = new RedditAuthService(repository, client)
    this.publishingService = new RedditPublishingService(repository, client)
    this.analyticsService = new RedditAnalyticsService(repository, client)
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
          title: 'Reddit connected',
          body: `Your Reddit account (u/${result.redditUsername}) has been connected successfully.`,
        })
        .catch(() => {/* non-critical */})
    }

    return result
  }

  postText(input: PostTextInput) {
    return this.publishingService.postText(input)
  }

  postLink(input: PostLinkInput) {
    return this.publishingService.postLink(input)
  }

  postImage(input: PostImageInput) {
    return this.publishingService.postImage(input)
  }

  getProfile(userId: string, redditUsername?: string) {
    return this.analyticsService.getProfile(userId, redditUsername)
  }

  listConnections(userId: string) {
    return this.analyticsService.listConnections(userId)
  }

  async disconnectConnection(userId: string, redditUsername: string) {
    const result = await this.analyticsService.disconnectConnection(userId, redditUsername)

    this.notificationsRepo
      .create({
        userId,
        type: 'SYSTEM',
        title: 'Reddit disconnected',
        body: `Your Reddit account (u/${redditUsername}) has been disconnected. Reconnect anytime from Settings → Integrations.`,
      })
      .catch(() => {/* non-critical */})

    return result
  }

  setPrimaryConnection(userId: string, redditUsername: string) {
    return this.analyticsService.setPrimaryConnection(userId, redditUsername)
  }
}
