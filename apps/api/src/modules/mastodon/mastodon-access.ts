import { decryptToken } from '../../shared/security/token-cipher.js'
import type { MastodonRepository } from './mastodon.repository.js'

export type MastodonAccessContext = {
  connection: NonNullable<Awaited<ReturnType<MastodonRepository['getPrimaryConnection']>>>
  accessToken: string
}

export async function resolveAccessContext(
  repository: MastodonRepository,
  userId: string,
  mastodonAccountId?: string
): Promise<MastodonAccessContext> {
  const connection = mastodonAccountId
    ? await (async () => {
        // When mastodonAccountId is provided we need the instanceUrl too — get primary as fallback
        // or list connections to find the matching one
        const all = await repository.listConnections(userId)
        const match = all.find(
          (c) => c.mastodonAccountId === mastodonAccountId && c.status === 'CONNECTED'
        )
        if (!match) throw new Error('Mastodon connection not found for this user')
        return match
      })()
    : await repository.getPrimaryConnection(userId)

  if (!connection) {
    throw new Error('No active Mastodon account found for this user')
  }

  const accessToken = decryptToken(connection.encryptedToken)
  return { connection, accessToken }
}
