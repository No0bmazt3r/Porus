import { encryptToken } from '../../shared/security/token-cipher.js'
import { InstagramClient } from './instagram.client.js'
import { type LastOauthDebugSnapshot } from './instagram-oauth-debug.store.js'
import { InstagramRepository } from './instagram.repository.js'

type FacebookPage = Awaited<ReturnType<InstagramClient['listFacebookPages']>>[number]

type SavedConnection = { igUserId: string; pageId: string; pageName: string }

type LongLivedUserToken = {
  accessToken: string
  expiresAt: Date | null
}

type ProcessResult = {
  pageLookup: LastOauthDebugSnapshot['pageLookups'][number]
  savedConnection: SavedConnection | null
}

export class InstagramOauthPageProcessorService {
  constructor(
    private readonly repository: InstagramRepository,
    private readonly client: InstagramClient
  ) {}

  async processPage(
    userId: string,
    page: FacebookPage,
    longLivedUserToken: LongLivedUserToken
  ): Promise<ProcessResult> {
    console.info('[instagram] inspecting page', {
      userId,
      pageId: page.id,
      pageName: page.name,
    })

    const pageDetails = await this.client.getPageDetails(page.id, page.access_token)
    const pageLookup = {
      pageId: page.id,
      pageName: page.name,
      rawPageDetails: pageDetails,
    }

    const instagramAccount = pageDetails.instagram_business_account

    if (!instagramAccount?.id) {
      console.warn('[instagram] no instagram_business_account on page', {
        userId,
        pageId: page.id,
        pageName: page.name,
      })

      return {
        pageLookup,
        savedConnection: null,
      }
    }

    console.info('[instagram] found instagram_business_account', {
      userId,
      pageId: page.id,
      pageName: page.name,
      igUserId: instagramAccount.id,
    })

    const profile = await this.client.getIgProfile(instagramAccount.id, page.access_token)

    await this.repository.upsertConnection({
      userId,
      igUserId: instagramAccount.id,
      pageId: page.id,
      pageName: page.name,
      encryptedToken: encryptToken(page.access_token),
      encryptedUserToken: encryptToken(longLivedUserToken.accessToken),
      tokenType: 'PAGE',
      tokenExpiresAt: null,
      userTokenExpiresAt: longLivedUserToken.expiresAt,
      username: profile.username,
      name: profile.name,
      followersCount: profile.followers_count,
    })

    const savedConnection = {
      igUserId: instagramAccount.id,
      pageId: page.id,
      pageName: page.name,
    }

    console.info('[instagram] connection saved', {
      userId,
      pageId: page.id,
      pageName: page.name,
      igUserId: instagramAccount.id,
      username: profile.username ?? null,
    })

    return {
      pageLookup,
      savedConnection,
    }
  }
}