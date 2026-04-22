import { RedditConnectionRecordRepository } from './reddit-connection-record.repository.js'
import { RedditPrimaryConnectionRepository } from './reddit-primary-connection.repository.js'

export class RedditConnectionRepository {
  private readonly record = new RedditConnectionRecordRepository()
  private readonly primary = new RedditPrimaryConnectionRepository()

  upsertConnection(input: Parameters<RedditConnectionRecordRepository['upsertConnection']>[0]) {
    return this.record.upsertConnection(input)
  }

  getConnection(userId: string, redditUsername: string) {
    return this.record.getConnection(userId, redditUsername)
  }

  getPrimaryConnection(userId: string) {
    return this.record.getPrimaryConnection(userId)
  }

  listConnections(userId: string) {
    return this.record.listConnections(userId)
  }

  updateToken(input: Parameters<RedditConnectionRecordRepository['updateToken']>[0]) {
    return this.record.updateToken(input)
  }

  updateStatus(id: string, status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED') {
    return this.record.updateStatus(id, status)
  }

  findConnectionsExpiringSoon(thresholdDays: number) {
    return this.record.findConnectionsExpiringSoon(thresholdDays)
  }

  disconnectConnection(userId: string, redditUsername: string) {
    return this.primary.disconnectConnection(userId, redditUsername)
  }

  setPrimaryConnection(userId: string, redditUsername: string) {
    return this.primary.setPrimaryConnection(userId, redditUsername)
  }
}
