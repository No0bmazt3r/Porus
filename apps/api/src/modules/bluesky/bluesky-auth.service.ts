import { encryptToken } from '../../shared/security/token-cipher.js'
import { parseBlueskyError } from './bluesky.error.js'
import { BlueskyClient } from './bluesky.client.js'
import { BlueskyRepository } from './bluesky.repository.js'
import type { ConnectInput } from './bluesky.types.js'

export class BlueskyAuthService {
  constructor(
    private readonly repository: BlueskyRepository,
    private readonly client: BlueskyClient
  ) {}

  async connect(input: ConnectInput) {
    try {
      const session = await this.client.login(input.identifier, input.appPassword)

      // accessJwt expires in ~2 hours, refreshJwt in ~90 days
      const tokenExpiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000)

      const connection = await this.repository.upsertConnection({
        userId: input.userId,
        bskyDid: session.did,
        handle: session.handle,
        encryptedToken: encryptToken(session.accessJwt),
        encryptedRefreshToken: encryptToken(session.refreshJwt),
        tokenExpiresAt,
      })

      return {
        connected: true,
        userId: input.userId,
        bskyDid: session.did,
        handle: session.handle,
        connectionId: connection.id,
      }
    } catch (error) {
      throw new Error(parseBlueskyError(error))
    }
  }
}
