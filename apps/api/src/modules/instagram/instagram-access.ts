import { decryptToken } from '../../shared/security/token-cipher.js'
import { InstagramRepository } from './instagram.repository.js'

export type InstagramAccessContext = {
  connection: NonNullable<Awaited<ReturnType<InstagramRepository['getConnection']>>>
  accessToken: string
}

export async function resolveAccessContext(
  repository: InstagramRepository,
  userId: string,
  igUserId?: string
): Promise<InstagramAccessContext> {
  const connection = igUserId
    ? await repository.getConnection(userId, igUserId)
    : await repository.getPrimaryConnection(userId)

  if (!connection) {
    throw new Error(
      igUserId
        ? 'Instagram connection not found for this user'
        : 'No active Instagram account found for this user'
    )
  }

  return {
    connection,
    accessToken: decryptToken(connection.encryptedToken),
  }
}
