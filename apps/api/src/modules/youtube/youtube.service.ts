import { NotificationsRepository } from '../notifications/notifications.repository.js'
import { YoutubeClient } from './youtube.client.js'
import { YoutubeRepository } from './youtube.repository.js'
import { YoutubeAuthService } from './youtube-auth.service.js'
import { YoutubeAnalyticsService } from './youtube-analytics.service.js'
import { YoutubePublishingService } from './youtube-publishing.service.js'
import type { PostVideoInput } from './youtube.types.js'

export class YoutubeService {
  private readonly authService: YoutubeAuthService
  private readonly publishingService: YoutubePublishingService
  private readonly analyticsService: YoutubeAnalyticsService
  private readonly notificationsRepo: NotificationsRepository

  constructor(
    repository: YoutubeRepository,
    client: YoutubeClient,
    notificationsRepo = new NotificationsRepository()
  ) {
    this.authService = new YoutubeAuthService(repository, client)
    this.publishingService = new YoutubePublishingService(repository, client)
    this.analyticsService = new YoutubeAnalyticsService(repository, client)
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
          title: 'YouTube connected',
          body: `Your YouTube channel (${result.channelTitle}) has been connected successfully.`,
        })
        .catch(() => {/* non-critical */})
    }
    return result
  }

  postVideo(input: PostVideoInput) {
    return this.publishingService.postVideo(input)
  }

  getProfile(userId: string, youtubeChannelId?: string) {
    return this.analyticsService.getProfile(userId, youtubeChannelId)
  }

  listConnections(userId: string) {
    return this.analyticsService.listConnections(userId)
  }

  async disconnectConnection(userId: string, youtubeChannelId: string) {
    const result = await this.analyticsService.disconnectConnection(userId, youtubeChannelId)
    this.notificationsRepo
      .create({
        userId,
        type: 'SYSTEM',
        title: 'YouTube disconnected',
        body: 'Your YouTube channel has been disconnected. Reconnect anytime from Settings → Integrations.',
      })
      .catch(() => {/* non-critical */})
    return result
  }

  setPrimaryConnection(userId: string, youtubeChannelId: string) {
    return this.analyticsService.setPrimaryConnection(userId, youtubeChannelId)
  }
}
