import { InstagramConnectionRepository } from './instagram-connection.repository.js'
import { InstagramContentRepository } from './instagram-content.repository.js'

export class InstagramRepository {
  private readonly connectionRepository = new InstagramConnectionRepository()
  private readonly contentRepository = new InstagramContentRepository()

  upsertConnection(input: {
    userId: string
    igUserId: string
    pageId: string
    pageName?: string
    encryptedToken: string
    encryptedUserToken?: string
    tokenType: 'USER' | 'PAGE'
    tokenExpiresAt: Date | null
    userTokenExpiresAt?: Date | null
    username?: string
    name?: string
    followersCount?: number
  }) {
    return this.connectionRepository.upsertConnection(input)
  }

  getConnection(userId: string, igUserId: string) {
    return this.connectionRepository.getConnection(userId, igUserId)
  }

  getPrimaryConnection(userId: string) {
    return this.connectionRepository.getPrimaryConnection(userId)
  }

  listConnections(userId: string) {
    return this.connectionRepository.listConnections(userId)
  }

  createPostRecord(input: {
    connectionId: string
    caption: string
    mediaUrls: string[]
    mediaType: 'IMAGE' | 'VIDEO' | 'REELS' | 'CAROUSEL_ALBUM'
    status: 'DRAFT' | 'SCHEDULED' | 'POSTED' | 'FAILED'
    instagramMediaId?: string
    instagramPermalink?: string
    scheduledAt?: Date
    postedAt?: Date
    errorMessage?: string
  }) {
    return this.contentRepository.createPostRecord(input)
  }

  createInsightSnapshot(input: {
    connectionId: string
    mediaId?: string
    scope: string
    payload: unknown
  }) {
    return this.contentRepository.createInsightSnapshot(input)
  }

  updateConnectionToken(input: {
    userId: string
    igUserId: string
    encryptedToken: string
    tokenExpiresAt: Date | null
    status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED'
  }) {
    return this.connectionRepository.updateConnectionToken(input)
  }

  findConnectionsExpiringSoon(withinDays: number) {
    return this.connectionRepository.findConnectionsExpiringSoon(withinDays)
  }

  updateUserTokenByConnectionId(input: {
    id: string
    encryptedUserToken: string
    userTokenExpiresAt: Date
    status: 'CONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED'
  }) {
    return this.connectionRepository.updateUserTokenByConnectionId(input)
  }

  updateStatusByConnectionId(
    id: string,
    status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED'
  ) {
    return this.connectionRepository.updateStatusByConnectionId(id, status)
  }

  disconnectConnection(userId: string, igUserId: string) {
    return this.connectionRepository.disconnectConnection(userId, igUserId)
  }

  setPrimaryConnection(userId: string, igUserId: string) {
    return this.connectionRepository.setPrimaryConnection(userId, igUserId)
  }
}
