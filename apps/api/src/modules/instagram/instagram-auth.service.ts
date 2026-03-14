import { randomUUID } from 'node:crypto'
import { encryptToken } from '../../shared/security/token-cipher.js'
import { InstagramClient } from './instagram.client.js'
import { InstagramRepository } from './instagram.repository.js'
import { type OauthState } from './instagram.types.js'

export type LastOauthDebugSnapshot = {
  userId: string
  pages: Array<{ id: string; name: string }>
  pageLookups: Array<{
    pageId: string
    pageName: string
    rawPageDetails: {
      id: string
      name?: string
      instagram_business_account?: { id: string }
    }
  }>
  savedConnections: Array<{ igUserId: string; pageId: string; pageName: string }>
  capturedAt: string
}

const lastOauthDebugByUser = new Map<string, LastOauthDebugSnapshot>()

export class InstagramAuthService {
  constructor(
    private readonly repository: InstagramRepository,
    private readonly client: InstagramClient
  ) {}

  createAuthUrl(userId: string, redirectTo?: string) {
    const statePayload: OauthState = {
      userId,
      nonce: randomUUID(),
      ...(redirectTo ? { redirectTo } : {}),
    }

    const state = Buffer.from(JSON.stringify(statePayload), 'utf8').toString('base64url')
    return this.client.buildAuthUrl(state)
  }

  async handleCallback(code: string, encodedState: string) {
    const state = JSON.parse(
      Buffer.from(encodedState, 'base64url').toString('utf8')
    ) as OauthState

    console.info('[instagram] handleCallback start', {
      userId: state.userId,
      hasRedirectTo: Boolean(state.redirectTo),
    })

    const shortToken = await this.client.exchangeCodeForShortLivedToken(code)
    const longToken = await this.client.exchangeForLongLivedToken(shortToken.access_token)

    const pages = await this.client.listFacebookPages(longToken.access_token)
    const pageLookups: LastOauthDebugSnapshot['pageLookups'] = []

    console.info('[instagram] pages fetched', {
      userId: state.userId,
      totalPages: pages.length,
      pages: pages.map((page) => ({ id: page.id, name: page.name })),
    })

    const savedConnections: Array<{ igUserId: string; pageId: string; pageName: string }> = []

    for (const page of pages) {
      console.info('[instagram] inspecting page', {
        userId: state.userId,
        pageId: page.id,
        pageName: page.name,
      })

      const pageDetails = await this.client.getPageDetails(page.id, page.access_token)

      pageLookups.push({
        pageId: page.id,
        pageName: page.name,
        rawPageDetails: pageDetails,
      })

      const instagramAccount = pageDetails.instagram_business_account

      if (!instagramAccount?.id) {
        console.warn('[instagram] no instagram_business_account on page', {
          userId: state.userId,
          pageId: page.id,
          pageName: page.name,
        })
        continue
      }

      console.info('[instagram] found instagram_business_account', {
        userId: state.userId,
        pageId: page.id,
        pageName: page.name,
        igUserId: instagramAccount.id,
      })

      const profile = await this.client.getIgProfile(instagramAccount.id, page.access_token)

      await this.repository.upsertConnection({
        userId: state.userId,
        igUserId: instagramAccount.id,
        pageId: page.id,
        pageName: page.name,
        encryptedToken: encryptToken(page.access_token),
        tokenType: 'PAGE',
        tokenExpiresAt: null,
        username: profile.username,
        name: profile.name,
        followersCount: profile.followers_count,
      })

      savedConnections.push({
        igUserId: instagramAccount.id,
        pageId: page.id,
        pageName: page.name,
      })

      console.info('[instagram] connection saved', {
        userId: state.userId,
        pageId: page.id,
        pageName: page.name,
        igUserId: instagramAccount.id,
        username: profile.username ?? null,
      })
    }

    console.info('[instagram] handleCallback complete', {
      userId: state.userId,
      savedConnections: savedConnections.length,
    })

    lastOauthDebugByUser.set(state.userId, {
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

  getLastOauthDebug(userId: string) {
    return lastOauthDebugByUser.get(userId) ?? null
  }
}
