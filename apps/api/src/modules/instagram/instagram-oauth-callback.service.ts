import { InstagramClient } from './instagram.client.js'
import { type LastOauthDebugSnapshot, setLastOauthDebug } from './instagram-oauth-debug.store.js'
import { InstagramOauthPageProcessorService } from './instagram-oauth-page-processor.service.js'
import { InstagramRepository } from './instagram.repository.js'
import { type OauthState } from './instagram.types.js'
import { logger } from '../../shared/logger.js'

const log = logger.child({ module: 'instagram-oauth-callback' })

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

  private resolveUserTokenExpiry(expiresIn?: number | string): Date | null {
    const expiresInSeconds =
      typeof expiresIn === 'number'
        ? expiresIn
        : typeof expiresIn === 'string'
          ? Number.parseInt(expiresIn, 10)
          : Number.NaN

    if (!Number.isFinite(expiresInSeconds) || expiresInSeconds <= 0) {
      return null
    }

    return new Date(Date.now() + expiresInSeconds * 1000)
  }

  async handleCallback(code: string, state: OauthState): Promise<CallbackResult> {
    log.info({ userId: state.userId, hasRedirectTo: Boolean(state.redirectTo) }, 'handleCallback start')

    const longToken = await this.fetchLongLivedToken(code)
    const pages = await this.client.listFacebookPages(longToken.access_token)
    const userTokenExpiresAt = this.resolveUserTokenExpiry(longToken.expires_in)
    const pageLookups: LastOauthDebugSnapshot['pageLookups'] = []

    if (!userTokenExpiresAt) {
      log.warn('long-lived token returned without valid expires_in; refresh job will skip this connection until re-auth')
    }

    log.info(
      {
        userId: state.userId,
        totalPages: pages.length,
        pages: pages.map((page) => ({ id: page.id, name: page.name })),
      },
      'pages fetched'
    )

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

    log.info(
      { userId: state.userId, savedConnections: savedConnections.length },
      'handleCallback complete'
    )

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