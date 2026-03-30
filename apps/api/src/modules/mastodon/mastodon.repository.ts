import { MastodonConnectionRepository } from './mastodon-connection.repository.js'
import { MastodonContentRepository } from './mastodon-content.repository.js'

export class MastodonRepository {
  private readonly connectionRepo = new MastodonConnectionRepository()
  private readonly contentRepo = new MastodonContentRepository()

  upsertConnection(input: Parameters<MastodonConnectionRepository['upsertConnection']>[0]) {
    return this.connectionRepo.upsertConnection(input)
  }

  getConnection(userId: string, mastodonAccountId: string, instanceUrl: string) {
    return this.connectionRepo.getConnection(userId, mastodonAccountId, instanceUrl)
  }

  getPrimaryConnection(userId: string) {
    return this.connectionRepo.getPrimaryConnection(userId)
  }

  listConnections(userId: string) {
    return this.connectionRepo.listConnections(userId)
  }

  updateTokenByConnectionId(input: Parameters<MastodonConnectionRepository['updateTokenByConnectionId']>[0]) {
    return this.connectionRepo.updateTokenByConnectionId(input)
  }

  updateStatusByConnectionId(id: string, status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED') {
    return this.connectionRepo.updateStatusByConnectionId(id, status)
  }

  updateFollowerCount(id: string, followersCount: number) {
    return this.connectionRepo.updateFollowerCount(id, followersCount)
  }

  findByStatus(status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED') {
    return this.connectionRepo.findByStatus(status)
  }

  disconnectConnection(userId: string, mastodonAccountId: string, instanceUrl: string) {
    return this.connectionRepo.disconnectConnection(userId, mastodonAccountId, instanceUrl)
  }

  setPrimaryConnection(userId: string, mastodonAccountId: string, instanceUrl: string) {
    return this.connectionRepo.setPrimaryConnection(userId, mastodonAccountId, instanceUrl)
  }

  createPostRecord(input: Parameters<MastodonContentRepository['createPostRecord']>[0]) {
    return this.contentRepo.createPostRecord(input)
  }

  createInsightSnapshot(input: Parameters<MastodonContentRepository['createInsightSnapshot']>[0]) {
    return this.contentRepo.createInsightSnapshot(input)
  }
}
