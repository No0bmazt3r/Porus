import { InstagramConnectionRecordRepository } from './instagram-connection-record.repository.js'
import { InstagramPrimaryConnectionRepository } from './instagram-primary-connection.repository.js'

export class InstagramConnectionRepository {
  private readonly recordRepository = new InstagramConnectionRecordRepository()
  private readonly primaryConnectionRepository = new InstagramPrimaryConnectionRepository()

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
    return this.recordRepository.upsertConnection(input)
  }

  getConnection(userId: string, igUserId: string) {
    return this.recordRepository.getConnection(userId, igUserId)
  }

  getPrimaryConnection(userId: string) {
    return this.recordRepository.getPrimaryConnection(userId)
  }

  listConnections(userId: string) {
    return this.recordRepository.listConnections(userId)
  }

  updateConnectionToken(input: {
    userId: string
    igUserId: string
    encryptedToken: string
    tokenExpiresAt: Date | null
    status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED'
  }) {
    return this.recordRepository.updateConnectionToken(input)
  }

  findConnectionsExpiringSoon(withinDays: number) {
    return this.recordRepository.findConnectionsExpiringSoon(withinDays)
  }

  updateUserTokenByConnectionId(input: {
    id: string
    encryptedUserToken: string
    userTokenExpiresAt: Date
    status: 'CONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED'
  }) {
    return this.recordRepository.updateUserTokenByConnectionId(input)
  }

  updateStatusByConnectionId(
    id: string,
    status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED'
  ) {
    return this.recordRepository.updateStatusByConnectionId(id, status)
  }

  disconnectConnection(userId: string, igUserId: string) {
    return this.primaryConnectionRepository.disconnectConnection(userId, igUserId)
  }

  setPrimaryConnection(userId: string, igUserId: string) {
    return this.primaryConnectionRepository.setPrimaryConnection(userId, igUserId)
  }
}