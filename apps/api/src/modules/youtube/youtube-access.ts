import { decryptToken } from '../../shared/security/token-cipher.js'
import type { YoutubeRepository } from './youtube.repository.js'

export type YoutubeAccessContext = {
  connection: NonNullable<Awaited<ReturnType<YoutubeRepository['getPrimaryConnection']>>>
  accessToken: string
}

export async function resolveAccessContext(
  repository: YoutubeRepository,
  userId: string,
  youtubeChannelId?: string
): Promise<YoutubeAccessContext> {
  const connection = youtubeChannelId
    ? await repository.getConnection(userId, youtubeChannelId)
    : await repository.getPrimaryConnection(userId)

  if (!connection) throw new Error('No active YouTube channel connection for this user')
  if (connection.status !== 'CONNECTED') {
    throw new Error('YouTube connection is not active. Please reconnect your channel.')
  }
  const accessToken = decryptToken(connection.encryptedToken)
  return { connection, accessToken }
}
