import { MastodonRepository } from './mastodon.repository.js'

// Mastodon access tokens do not expire on most instances.
// This service handles reactive cleanup of TOKEN_EXPIRED connections.
export class MastodonTokenRefreshService {
  constructor(private readonly repository: MastodonRepository) {}

  async refreshExpiringTokens() {
    // Mastodon tokens generally do not expire.
    // Handle 401s reactively in the client layer by marking status TOKEN_EXPIRED.
    // Here we simply clean up connections stuck in REFRESH_FAILED.
    const expired = await this.repository.findByStatus('TOKEN_EXPIRED')

    for (const connection of expired) {
      // No programmatic refresh — user must reconnect.
      await this.repository.updateStatusByConnectionId(connection.id, 'REFRESH_FAILED')
    }

    return {
      checked: expired.length,
      refreshed: 0,
      failed: expired.length,
    }
  }
}
