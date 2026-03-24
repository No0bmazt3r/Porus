import { InstagramAccountApiClient } from './instagram-account-api.client.js'
import { InstagramAuthApiClient } from './instagram-auth-api.client.js'
import { InstagramMediaApiClient } from './instagram-media-api.client.js'

export class InstagramClient {
  private readonly authApi = new InstagramAuthApiClient()
  private readonly accountApi = new InstagramAccountApiClient()
  private readonly mediaApi = new InstagramMediaApiClient()

  buildAuthUrl(state: string) {
    return this.authApi.buildAuthUrl(state)
  }

  exchangeCodeForShortLivedToken(code: string) {
    return this.authApi.exchangeCodeForShortLivedToken(code)
  }

  exchangeForLongLivedToken(shortLivedToken: string) {
    return this.authApi.exchangeForLongLivedToken(shortLivedToken)
  }

  listFacebookPages(accessToken: string) {
    return this.authApi.listFacebookPages(accessToken)
  }

  getPageDetails(pageId: string, pageAccessToken: string) {
    return this.authApi.getPageDetails(pageId, pageAccessToken)
  }

  async getInstagramBusinessAccount(pageId: string, pageAccessToken: string) {
    const pageDetails = await this.getPageDetails(pageId, pageAccessToken)
    return pageDetails.instagram_business_account
  }

  getIgProfile(igUserId: string, accessToken: string) {
    return this.accountApi.getIgProfile(igUserId, accessToken)
  }

  createMediaContainer(igUserId: string, params: Record<string, unknown>) {
    return this.mediaApi.createMediaContainer(igUserId, params)
  }

  getContainerStatus(containerId: string, accessToken: string) {
    return this.mediaApi.getContainerStatus(containerId, accessToken)
  }

  publishMedia(igUserId: string, creationId: string, accessToken: string, scheduledPublishTime?: number) {
    return this.mediaApi.publishMedia(igUserId, creationId, accessToken, scheduledPublishTime)
  }

  getPostInsights(mediaId: string, accessToken: string, metrics: string) {
    return this.mediaApi.getPostInsights(mediaId, accessToken, metrics)
  }

  getMediaDetails(mediaId: string, accessToken: string) {
    return this.mediaApi.getMediaDetails(mediaId, accessToken)
  }

  getAccountInsights(
    igUserId: string,
    accessToken: string,
    metric: string,
    period: string,
    since?: number,
    until?: number,
    metricType?: string,
    breakdown?: string
  ) {
    return this.accountApi.getAccountInsights(
      igUserId,
      accessToken,
      metric,
      period,
      since,
      until,
      metricType,
      breakdown
    )
  }

  listRecentMedia(igUserId: string, accessToken: string, limit = 20) {
    return this.accountApi.listRecentMedia(igUserId, accessToken, limit)
  }

  refreshLongLivedToken(token: string) {
    return this.accountApi.refreshLongLivedToken(token)
  }
}
