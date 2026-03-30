import { MastodonClient } from './mastodon.client.js'

const POLL_INTERVAL_MS = 1500
const MAX_ATTEMPTS = 20

export class MastodonMediaPollingService {
  constructor(private readonly client: MastodonClient) {}

  async waitUntilReady(instanceUrl: string, accessToken: string, mediaId: string): Promise<string> {
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const media = await this.client.checkMediaReady({ instanceUrl, accessToken, mediaId })

      if (media.url !== null) {
        return mediaId
      }

      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS))
    }

    // If media never becomes ready, still return the ID and let Mastodon handle it
    return mediaId
  }
}
