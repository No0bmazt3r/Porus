import { MastodonConnectionRecordRepository } from './mastodon-connection-record.repository.js'
import { MastodonPrimaryConnectionRepository } from './mastodon-primary-connection.repository.js'

export class MastodonConnectionRepository {
  private readonly record = new MastodonConnectionRecordRepository()
  private readonly primary = new MastodonPrimaryConnectionRepository()

  upsertConnection(input: Parameters<MastodonConnectionRecordRepository['upsertConnection']>[0]) {
    return this.record.upsertConnection(input)
  }

  getConnection(userId: string, mastodonAccountId: string, instanceUrl: string) {
    return this.record.getConnection(userId, mastodonAccountId, instanceUrl)
  }

  getPrimaryConnection(userId: string) {
    return this.record.getPrimaryConnection(userId)
  }

  listConnections(userId: string) {
    return this.record.listConnections(userId)
  }

  updateTokenByConnectionId(input: Parameters<MastodonConnectionRecordRepository['updateTokenByConnectionId']>[0]) {
    return this.record.updateTokenByConnectionId(input)
  }

  updateStatusByConnectionId(id: string, status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED') {
    return this.record.updateStatusByConnectionId(id, status)
  }

  updateFollowerCount(id: string, followersCount: number) {
    return this.record.updateFollowerCount(id, followersCount)
  }

  findByStatus(status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED') {
    return this.record.findByStatus(status)
  }

  disconnectConnection(userId: string, mastodonAccountId: string, instanceUrl: string) {
    return this.primary.disconnectConnection(userId, mastodonAccountId, instanceUrl)
  }

  setPrimaryConnection(userId: string, mastodonAccountId: string, instanceUrl: string) {
    return this.primary.setPrimaryConnection(userId, mastodonAccountId, instanceUrl)
  }
}
