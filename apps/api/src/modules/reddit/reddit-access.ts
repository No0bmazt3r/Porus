import { decryptToken } from '../../shared/security/token-cipher.js'
import type { RedditRepository } from './reddit.repository.js'

export type RedditAccessContext = {
  connection: NonNullable<Awaited<ReturnType<RedditRepository['getPrimaryConnection']>>>
  accessToken: string
}

export async function resolveAccessContext(
  repository: RedditRepository,
  userId: string,
  redditUsername?: string
): Promise<RedditAccessContext> {
  const connection = redditUsername
    ? await repository.getConnection(userId, redditUsername)
    : await repository.getPrimaryConnection(userId)

  if (!connection) {
    throw new Error('No active Reddit account found for this user')
  }

  if (connection.status !== 'CONNECTED') {
    throw new Error('Reddit connection is not active. Please reconnect your account.')
  }

  const accessToken = decryptToken(connection.encryptedToken)
  return { connection, accessToken }
}
