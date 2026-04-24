import { decryptToken } from '../../shared/security/token-cipher.js'
import type { TumblrRepository } from './tumblr.repository.js'

export type TumblrAccessContext = {
  connection: NonNullable<Awaited<ReturnType<TumblrRepository['getPrimaryConnection']>>>
  accessToken: string
}

export async function resolveAccessContext(
  repository: TumblrRepository,
  userId: string,
  tumblrUserName?: string
): Promise<TumblrAccessContext> {
  const connection = tumblrUserName
    ? await repository.getConnection(userId, tumblrUserName)
    : await repository.getPrimaryConnection(userId)

  if (!connection) {
    throw new Error('No active Tumblr account found for this user')
  }

  if (connection.status !== 'CONNECTED') {
    throw new Error('Tumblr connection is not active. Please reconnect your account.')
  }

  const accessToken = decryptToken(connection.encryptedToken)
  return { connection, accessToken }
}
