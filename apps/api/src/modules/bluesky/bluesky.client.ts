import type { BskyAgent, BlobRef } from '@atproto/api'
import { BlueskyAuthApiClient } from './bluesky-auth-api.client.js'
import { BlueskyAccountApiClient } from './bluesky-account-api.client.js'
import { BlueskyMediaApiClient } from './bluesky-media-api.client.js'

export class BlueskyClient {
  private readonly authClient = new BlueskyAuthApiClient()
  private readonly accountClient = new BlueskyAccountApiClient()
  private readonly mediaClient = new BlueskyMediaApiClient()

  login(identifier: string, password: string) {
    return this.authClient.login(identifier, password)
  }

  getProfile(agent: BskyAgent, did: string) {
    return this.accountClient.getProfile(agent, did)
  }

  refreshSession(refreshJwt: string, serviceUrl: string) {
    return this.accountClient.refreshSession(refreshJwt, serviceUrl)
  }

  uploadBlob(agent: BskyAgent, buffer: Buffer, mimeType: string) {
    return this.mediaClient.uploadBlob(agent, buffer, mimeType)
  }

  postText(agent: BskyAgent, text: string) {
    return this.mediaClient.postText(agent, text)
  }

  postImage(
    agent: BskyAgent,
    text: string,
    images: Array<{ blob: BlobRef; alt: string }>
  ) {
    return this.mediaClient.postImage(agent, text, images)
  }
}
