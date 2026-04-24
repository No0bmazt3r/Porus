import { parseYoutubeError } from './youtube.error.js'
import { YoutubeClient } from './youtube.client.js'
import { YoutubeRepository } from './youtube.repository.js'
import { resolveAccessContext } from './youtube-access.js'

export class YoutubeAnalyticsService {
  constructor(
    private readonly repository: YoutubeRepository,
    private readonly client: YoutubeClient
  ) {}

  async getProfile(userId: string, youtubeChannelId?: string) {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        userId,
        youtubeChannelId
      )
      const channel = await this.client.getMyChannel(accessToken)
      return {
        channelId: channel?.id ?? connection.youtubeChannelId,
        channelTitle: channel?.snippet.title ?? connection.channelTitle,
        subscriberCount: channel?.statistics?.subscriberCount,
        viewCount: channel?.statistics?.viewCount,
        videoCount: channel?.statistics?.videoCount,
        connectionId: connection.id,
      }
    } catch (error) {
      throw new Error(parseYoutubeError(error))
    }
  }

  async refreshOverview(userId: string) {
    try {
      const { connection, accessToken } = await resolveAccessContext(this.repository, userId)
      const channel = await this.client.getMyChannel(accessToken)
      if (!channel) return
      await this.repository.createInsightSnapshot({
        connectionId: connection.id,
        scope: 'account',
        payload: {
          subscriberCount: channel.statistics?.subscriberCount,
          viewCount: channel.statistics?.viewCount,
          videoCount: channel.statistics?.videoCount,
        },
      })
    } catch {
      /* best-effort */
    }
  }

  async refreshPostInsights(_userId: string) {
    // YouTube Analytics API is a separate endpoint with its own scopes.
    // Stub for now; implement once insight scope is granted.
  }

  listConnections(userId: string) {
    return this.repository.listConnections(userId).then((rows) =>
      rows.map((c) => ({
        id: c.id,
        userId: c.userId,
        youtubeChannelId: c.youtubeChannelId,
        channelTitle: c.channelTitle,
        channelHandle: c.channelHandle,
        subscriberCount: c.subscriberCount,
        viewCount: c.viewCount ? c.viewCount.toString() : null,
        videoCount: c.videoCount,
        isPrimary: c.isPrimary,
        status: c.status,
        connectedAt: c.connectedAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
      }))
    )
  }

  async disconnectConnection(userId: string, youtubeChannelId: string) {
    await this.repository.disconnectConnection(userId, youtubeChannelId)
    return { userId, youtubeChannelId, status: 'DISCONNECTED' as const }
  }

  async setPrimaryConnection(userId: string, youtubeChannelId: string) {
    const conn = await this.repository.setPrimaryConnection(userId, youtubeChannelId)
    return { userId, youtubeChannelId, isPrimary: conn.isPrimary, status: conn.status }
  }
}
