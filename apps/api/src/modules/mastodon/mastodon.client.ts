import { MastodonAuthApiClient } from './mastodon-auth-api.client.js'
import { MastodonAccountApiClient } from './mastodon-account-api.client.js'
import { MastodonMediaApiClient } from './mastodon-media-api.client.js'

export class MastodonClient {
  private readonly authClient = new MastodonAuthApiClient()
  private readonly accountClient = new MastodonAccountApiClient()
  private readonly mediaClient = new MastodonMediaApiClient()

  registerApp(instanceUrl: string) {
    return this.authClient.registerApp(instanceUrl)
  }

  buildAuthUrl(instanceUrl: string, clientId: string, state: string) {
    return this.authClient.buildAuthUrl(instanceUrl, clientId, state)
  }

  exchangeCodeForToken(input: Parameters<MastodonAuthApiClient['exchangeCodeForToken']>[0]) {
    return this.authClient.exchangeCodeForToken(input)
  }

  verifyCredentials(instanceUrl: string, accessToken: string) {
    return this.accountClient.verifyCredentials(instanceUrl, accessToken)
  }

  getStatus(instanceUrl: string, accessToken: string, statusId: string) {
    return this.accountClient.getStatus(instanceUrl, accessToken, statusId)
  }

  uploadMedia(input: Parameters<MastodonMediaApiClient['uploadMedia']>[0]) {
    return this.mediaClient.uploadMedia(input)
  }

  checkMediaReady(input: Parameters<MastodonMediaApiClient['checkMediaReady']>[0]) {
    return this.mediaClient.checkMediaReady(input)
  }

  postStatus(input: Parameters<MastodonMediaApiClient['postStatus']>[0]) {
    return this.mediaClient.postStatus(input)
  }
}
