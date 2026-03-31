import { RedditConnectionRepository } from './reddit-connection.repository.js'
import { RedditContentRepository } from './reddit-content.repository.js'

export class RedditRepository {
  private readonly connectionRepo = new RedditConnectionRepository()
  private readonly contentRepo = new RedditContentRepository()

  upsertConnection(input: Parameters<RedditConnectionRepository['upsertConnection']>[0]) {
    return this.connectionRepo.upsertConnection(input)
  }

  getConnection(userId: string, redditUsername: string) {
    return this.connectionRepo.getConnection(userId, redditUsername)
  }

  getPrimaryConnection(userId: string) {
    return this.connectionRepo.getPrimaryConnection(userId)
  }

  listConnections(userId: string) {
    return this.connectionRepo.listConnections(userId)
  }

  updateToken(input: Parameters<RedditConnectionRepository['updateToken']>[0]) {
    return this.connectionRepo.updateToken(input)
  }

  updateStatus(id: string, status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED') {
    return this.connectionRepo.updateStatus(id, status)
  }

  findConnectionsExpiringSoon(thresholdDays: number) {
    return this.connectionRepo.findConnectionsExpiringSoon(thresholdDays)
  }

  disconnectConnection(userId: string, redditUsername: string) {
    return this.connectionRepo.disconnectConnection(userId, redditUsername)
  }

  setPrimaryConnection(userId: string, redditUsername: string) {
    return this.connectionRepo.setPrimaryConnection(userId, redditUsername)
  }

  createPostRecord(input: Parameters<RedditContentRepository['createPostRecord']>[0]) {
    return this.contentRepo.createPostRecord(input)
  }

  createInsightSnapshot(input: Parameters<RedditContentRepository['createInsightSnapshot']>[0]) {
    return this.contentRepo.createInsightSnapshot(input)
  }
}
