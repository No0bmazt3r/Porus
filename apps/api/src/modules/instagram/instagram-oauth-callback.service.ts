import { InstagramClient } from './instagram.client.js'
import { type LastOauthDebugSnapshot, setLastOauthDebug } from './instagram-oauth-debug.store.js'
import { InstagramOauthPageProcessorService } from './instagram-oauth-page-processor.service.js'
import { InstagramRepository } from './instagram.repository.js'
import { type OauthState } from './instagram.types.js'

type CallbackResult = {
  userId: string
  connected: boolean
  connections: Array<{ igUserId: string; pageId: string; pageName: string }>
  redirectTo: string
}

export class InstagramOauthCallbackService {
  private readonly pageProcessor: InstagramOauthPageProcessorService

  constructor(repository: InstagramRepository, private readonly client: InstagramClient) {
    this.pageProcessor = new InstagramOauthPageProcessorService(repository, client)
  }

  private async fetchLongLivedToken(code: string) {
    const shortToken = await this.client.exchangeCodeForShortLivedToken(code)
    return this.client.exchangeForLongLivedToken(shortToken.access_token)
  }

  async handleCallback(code: string, state: OauthState): Promise<CallbackResult> {
    console.info('[instagram] handleCallback start', {
      userId: state.userId,
      hasRedirectTo: Boolean(state.redirectTo),
    })

    const longToken = await this.fetchLongLivedToken(code)
    const pages = await this.client.listFacebookPages(longToken.access_token)
    const userTokenExpiresAt = new Date(Date.now() + longToken.expires_in * 1000)
    const pageLookups: LastOauthDebugSnapshot['pageLookups'] = []

    console.info('[instagram] pages fetched', {
      userId: state.userId,
      totalPages: pages.length,
      pages: pages.map((page) => ({ id: page.id, name: page.name })),
    })

    const savedConnections: Array<{ igUserId: string; pageId: string; pageName: string }> = []

    for (const page of pages) {
      const result = await this.pageProcessor.processPage(state.userId, page, {
        accessToken: longToken.access_token,
        expiresAt: userTokenExpiresAt,
      })
      pageLookups.push(result.pageLookup)
      if (result.savedConnection) {
        savedConnections.push(result.savedConnection)
      }
    }

    console.info('[instagram] handleCallback complete', {
      userId: state.userId,
      savedConnections: savedConnections.length,
    })

    setLastOauthDebug(state.userId, {
      userId: state.userId,
      pages: pages.map((page) => ({ id: page.id, name: page.name })),
      pageLookups,
      savedConnections,
      capturedAt: new Date().toISOString(),
    })

    return {
      userId: state.userId,
      connected: savedConnections.length > 0,
      connections: savedConnections,
      redirectTo: state.redirectTo ?? '/settings/integrations',
    }
  }
}