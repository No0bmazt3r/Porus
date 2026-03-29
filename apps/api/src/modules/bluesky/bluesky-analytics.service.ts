import { parseBlueskyError } from './bluesky.error.js'
import { BlueskyClient } from './bluesky.client.js'
import { BlueskyRepository } from './bluesky.repository.js'
import { resolveAccessContext } from './bluesky-access.js'
import { BlueskyConnectionManagementService } from './bluesky-connection-management.service.js'

export class BlueskyAnalyticsService {
  private readonly connectionManagement: BlueskyConnectionManagementService

  constructor(
    private readonly repository: BlueskyRepository,
    private readonly client: BlueskyClient
  ) {
    this.connectionManagement = new BlueskyConnectionManagementService(repository, client)
  }

  async getProfile(userId: string, bskyDid?: string) {
    try {
      const { connection, agent } = await resolveAccessContext(this.repository, userId, bskyDid)
      const profile = await this.client.getProfile(agent, connection.bskyDid)

      return {
        did: profile.did,
        handle: profile.handle,
        displayName: profile.displayName,
        description: profile.description,
        avatar: profile.avatar,
        followersCount: profile.followersCount ?? 0,
        followsCount: profile.followsCount ?? 0,
        postsCount: profile.postsCount ?? 0,
      }
    } catch (error) {
      throw new Error(parseBlueskyError(error))
    }
  }

  // Called by the analytics cron — profile counts only
  async refreshOverview(userId: string) {
    try {
      const { connection, agent } = await resolveAccessContext(this.repository, userId)
      const profile = await this.client.getProfile(agent, connection.bskyDid)

      await this.repository.createInsightSnapshot({
        connectionId: connection.id,
        scope: 'account',
        payload: {
          followersCount: profile.followersCount ?? 0,
          followsCount: profile.followsCount ?? 0,
          postsCount: profile.postsCount ?? 0,
          fetchedAt: new Date().toISOString(),
        },
      })
    } catch {
      // Non-critical — don't block other users
    }
  }

  // No post-level analytics available on Bluesky
  async refreshPostInsights(_userId: string) {
    return
  }

  listConnections(userId: string) {
    return this.connectionManagement.listConnections(userId)
  }

  refreshToken(userId: string, bskyDid?: string) {
    return this.connectionManagement.refreshToken(userId, bskyDid)
  }

  disconnectConnection(userId: string, bskyDid: string) {
    return this.connectionManagement.disconnectConnection(userId, bskyDid)
  }

  setPrimaryConnection(userId: string, bskyDid: string) {
    return this.connectionManagement.setPrimaryConnection(userId, bskyDid)
  }
}
