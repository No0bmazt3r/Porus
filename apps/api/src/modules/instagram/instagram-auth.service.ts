import { InstagramClient } from './instagram.client.js'
import { getLastOauthDebug } from './instagram-oauth-debug.store.js'
import { InstagramOauthCallbackService } from './instagram-oauth-callback.service.js'
import { InstagramOauthStateService } from './instagram-oauth-state.service.js'
import { InstagramRepository } from './instagram.repository.js'

export class InstagramAuthService {
  private readonly oauthStateService = new InstagramOauthStateService()
  private readonly oauthCallbackService: InstagramOauthCallbackService

  constructor(
    repository: InstagramRepository,
    private readonly client: InstagramClient
  ) {
    this.oauthCallbackService = new InstagramOauthCallbackService(repository, client)
  }

  createAuthUrl(userId: string, redirectTo?: string) {
    const state = this.oauthStateService.encode(userId, redirectTo)
    return this.client.buildAuthUrl(state)
  }

  handleCallback(code: string, encodedState: string) {
    const state = this.oauthStateService.decode(encodedState)
    return this.oauthCallbackService.handleCallback(code, state)
  }

  getLastOauthDebug(userId: string) {
    return getLastOauthDebug(userId)
  }
}
