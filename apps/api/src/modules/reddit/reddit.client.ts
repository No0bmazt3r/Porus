import { RedditAuthApiClient } from './reddit-auth-api.client.js'
import { RedditAccountApiClient } from './reddit-account-api.client.js'
import { RedditMediaApiClient } from './reddit-media-api.client.js'

export class RedditClient {
  private readonly authClient = new RedditAuthApiClient()
  private readonly accountClient = new RedditAccountApiClient()
  private readonly mediaClient = new RedditMediaApiClient()

  buildAuthUrl(state: string) {
    return this.authClient.buildAuthUrl(state)
  }

  exchangeCode(code: string) {
    return this.authClient.exchangeCode(code)
  }

  refreshAccessToken(refreshToken: string) {
    return this.authClient.refreshAccessToken(refreshToken)
  }

  getMe(accessToken: string) {
    return this.accountClient.getMe(accessToken)
  }

  getPost(accessToken: string, postId: string) {
    return this.accountClient.getPost(accessToken, postId)
  }

  submitPost(input: Parameters<RedditMediaApiClient['submitPost']>[0]) {
    return this.mediaClient.submitPost(input)
  }
}
