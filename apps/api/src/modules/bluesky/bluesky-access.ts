import { BskyAgent } from '@atproto/api'
import { decryptToken, encryptToken } from '../../shared/security/token-cipher.js'
import { BSKY_SERVICE_URL } from './bluesky-api.constants.js'
import type { BlueskyRepository } from './bluesky.repository.js'

export type BlueskyAccessContext = {
  connection: NonNullable<Awaited<ReturnType<BlueskyRepository['getPrimaryConnection']>>>
  agent: BskyAgent
}

export async function resolveAccessContext(
  repository: BlueskyRepository,
  userId: string,
  bskyDid?: string
): Promise<BlueskyAccessContext> {
  const connection = bskyDid
    ? await repository.getConnection(userId, bskyDid)
    : await repository.getPrimaryConnection(userId)

  if (!connection) {
    throw new Error(
      bskyDid
        ? 'Bluesky connection not found for this user'
        : 'No active Bluesky account found for this user'
    )
  }

  const agent = new BskyAgent({
    service: BSKY_SERVICE_URL,
    persistSession: (evt, session) => {
      if ((evt === 'update' || evt === 'create') && session) {
        repository
          .updateTokensByConnectionId({
            id: connection.id,
            encryptedToken: encryptToken(session.accessJwt),
            encryptedRefreshToken: encryptToken(session.refreshJwt),
            status: 'CONNECTED',
          })
          .catch(() => {
            /* non-critical */
          })
      }
    },
  })

  await agent.resumeSession({
    did: connection.bskyDid,
    handle: connection.handle ?? connection.bskyDid,
    accessJwt: decryptToken(connection.encryptedToken),
    refreshJwt: connection.encryptedRefreshToken
      ? decryptToken(connection.encryptedRefreshToken)
      : '',
    active: true,
  })

  return { connection, agent }
}
