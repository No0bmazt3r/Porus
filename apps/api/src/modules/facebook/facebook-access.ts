import { decryptToken } from '../../shared/security/token-cipher.js'
import type { FacebookRepository } from './facebook.repository.js'

export type FacebookAccessContext = {
  connection: NonNullable<Awaited<ReturnType<FacebookRepository['getPrimaryConnection']>>>
  pageAccessToken: string
}

export async function resolveAccessContext(
  repository: FacebookRepository,
  userId: string,
  pageId?: string
): Promise<FacebookAccessContext> {
  const connection = pageId
    ? await repository.getConnection(userId, pageId)
    : await repository.getPrimaryConnection(userId)

  if (!connection) throw new Error('No active Facebook page connection for this user')
  if (connection.status !== 'CONNECTED') {
    throw new Error('Facebook connection is not active. Please reconnect your page.')
  }
  const pageAccessToken = decryptToken(connection.encryptedToken)
  return { connection, pageAccessToken }
}
