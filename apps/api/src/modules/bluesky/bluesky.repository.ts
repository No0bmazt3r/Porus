import { BlueskyConnectionRepository } from './bluesky-connection.repository.js'
import { BlueskyContentRepository } from './bluesky-content.repository.js'

export class BlueskyRepository {
  private readonly connectionRepo = new BlueskyConnectionRepository()
  private readonly contentRepo = new BlueskyContentRepository()

  upsertConnection(input: Parameters<BlueskyConnectionRepository['upsertConnection']>[0]) {
    return this.connectionRepo.upsertConnection(input)
  }

  getConnection(userId: string, bskyDid: string) {
    return this.connectionRepo.getConnection(userId, bskyDid)
  }

  getPrimaryConnection(userId: string) {
    return this.connectionRepo.getPrimaryConnection(userId)
  }

  listConnections(userId: string) {
    return this.connectionRepo.listConnections(userId)
  }

  updateTokensByConnectionId(input: Parameters<BlueskyConnectionRepository['updateTokensByConnectionId']>[0]) {
    return this.connectionRepo.updateTokensByConnectionId(input)
  }

  updateStatusByConnectionId(id: string, status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED') {
    return this.connectionRepo.updateStatusByConnectionId(id, status)
  }

  findConnectionsExpiringSoon(withinDays: number) {
    return this.connectionRepo.findConnectionsExpiringSoon(withinDays)
  }

  disconnectConnection(userId: string, bskyDid: string) {
    return this.connectionRepo.disconnectConnection(userId, bskyDid)
  }

  setPrimaryConnection(userId: string, bskyDid: string) {
    return this.connectionRepo.setPrimaryConnection(userId, bskyDid)
  }

  createPostRecord(input: Parameters<BlueskyContentRepository['createPostRecord']>[0]) {
    return this.contentRepo.createPostRecord(input)
  }

  createInsightSnapshot(input: Parameters<BlueskyContentRepository['createInsightSnapshot']>[0]) {
    return this.contentRepo.createInsightSnapshot(input)
  }
}
