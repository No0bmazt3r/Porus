import { encryptToken } from '../../shared/security/token-cipher.js'
import { encodeOauthState, decodeOauthState } from '../../shared/integrations/index.js'
import { parseYoutubeError } from './youtube.error.js'
import { YoutubeClient } from './youtube.client.js'
import { YoutubeRepository } from './youtube.repository.js'
import type { YoutubeOauthState } from './youtube.types.js'

export class YoutubeAuthService {
  constructor(
    private readonly repository: YoutubeRepository,
    private readonly client: YoutubeClient
  ) {}

  buildAuthUrl(userId: string, redirectTo?: string): string {
    const state = encodeOauthState<YoutubeOauthState>({
      userId,
      ...(redirectTo ? { redirectTo } : {}),
    })
    return this.client.buildAuthUrl(state)
  }

  async handleCallback(code: string, encodedState: string) {
    const state = decodeOauthState<YoutubeOauthState>(encodedState)

    try {
      const tokens = await this.client.exchangeCode(code)
      const accessToken = tokens.access_token
      const channel = await this.client.getMyChannel(accessToken)
      if (!channel) throw new Error('Google account has no YouTube channel')

      if (!tokens.refresh_token) {
        throw new Error(
          'YouTube did not return a refresh_token. Reconnect with prompt=consent and access_type=offline.'
        )
      }

      const tokenExpiresAt = tokens.expires_in
        ? new Date(Date.now() + tokens.expires_in * 1000)
        : new Date(Date.now() + 3600 * 1000)

      const connection = await this.repository.upsertConnection({
        userId: state.userId,
        youtubeChannelId: channel.id,
        channelTitle: channel.snippet.title,
        channelHandle: channel.snippet.customUrl,
        encryptedToken: encryptToken(accessToken),
        encryptedRefreshToken: encryptToken(tokens.refresh_token),
        tokenExpiresAt,
        subscriberCount: channel.statistics?.subscriberCount
          ? Number(channel.statistics.subscriberCount)
          : undefined,
        viewCount: channel.statistics?.viewCount
          ? BigInt(channel.statistics.viewCount)
          : undefined,
        videoCount: channel.statistics?.videoCount
          ? Number(channel.statistics.videoCount)
          : undefined,
      })

      return {
        connected: true,
        userId: state.userId,
        youtubeChannelId: channel.id,
        channelTitle: channel.snippet.title,
        connectionId: connection.id,
        redirectTo: state.redirectTo ?? '/settings/integrations',
      }
    } catch (error) {
      throw new Error(parseYoutubeError(error))
    }
  }
}
