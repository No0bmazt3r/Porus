import { BlueskyConnectionRecordRepository } from './bluesky-connection-record.repository.js'
import { BlueskyPrimaryConnectionRepository } from './bluesky-primary-connection.repository.js'

export class BlueskyConnectionRepository {
  private readonly record = new BlueskyConnectionRecordRepository()
  private readonly primary = new BlueskyPrimaryConnectionRepository()

  upsertConnection(input: Parameters<BlueskyConnectionRecordRepository['upsertConnection']>[0]) {
    return this.record.upsertConnection(input)
  }

  getConnection(userId: string, bskyDid: string) {
    return this.record.getConnection(userId, bskyDid)
  }

  getPrimaryConnection(userId: string) {
    return this.record.getPrimaryConnection(userId)
  }

  listConnections(userId: string) {
    return this.record.listConnections(userId)
  }

  updateTokensByConnectionId(input: Parameters<BlueskyConnectionRecordRepository['updateTokensByConnectionId']>[0]) {
    return this.record.updateTokensByConnectionId(input)
  }

  updateStatusByConnectionId(id: string, status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED') {
    return this.record.updateStatusByConnectionId(id, status)
  }

  findConnectionsExpiringSoon(withinDays: number) {
    return this.record.findConnectionsExpiringSoon(withinDays)
  }

  disconnectConnection(userId: string, bskyDid: string) {
    return this.primary.disconnectConnection(userId, bskyDid)
  }

  setPrimaryConnection(userId: string, bskyDid: string) {
    return this.primary.setPrimaryConnection(userId, bskyDid)
  }
}
