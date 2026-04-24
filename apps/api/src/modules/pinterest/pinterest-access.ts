import { decryptToken } from '../../shared/security/token-cipher.js'
import type { PinterestRepository } from './pinterest.repository.js'

export type PinterestAccessContext = {
  connection: NonNullable<Awaited<ReturnType<PinterestRepository['getPrimaryConnection']>>>
  accessToken: string
}

export async function resolveAccessContext(
  repository: PinterestRepository,
  userId: string,
  pinterestUserId?: string
): Promise<PinterestAccessContext> {
  const connection = pinterestUserId
    ? await repository.getConnection(userId, pinterestUserId)
    : await repository.getPrimaryConnection(userId)

  if (!connection) throw new Error('No active Pinterest account found for this user')
  if (connection.status !== 'CONNECTED') {
    throw new Error('Pinterest connection is not active. Please reconnect your account.')
  }
  const accessToken = decryptToken(connection.encryptedToken)
  return { connection, accessToken }
}
