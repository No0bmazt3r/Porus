import { prisma } from '../../shared/prisma.js'

export class RedditConnectionRecordRepository {
  async upsertConnection(input: {
    userId: string
    redditUsername: string
    encryptedToken: string
    encryptedRefreshToken: string
    tokenExpiresAt: Date
    linkKarma?: number
    commentKarma?: number
  }) {
    return prisma.$transaction(async (tx) => {
      await tx.redditConnection.updateMany({
        where: { userId: input.userId, isPrimary: true },
        data: { isPrimary: false },
      })

      return tx.redditConnection.upsert({
        where: {
          userId_redditUsername: {
            userId: input.userId,
            redditUsername: input.redditUsername,
          },
        },
        update: {
          encryptedToken: input.encryptedToken,
          encryptedRefreshToken: input.encryptedRefreshToken,
          tokenExpiresAt: input.tokenExpiresAt,
          linkKarma: input.linkKarma,
          commentKarma: input.commentKarma,
          isPrimary: true,
          status: 'CONNECTED',
        },
        create: {
          userId: input.userId,
          redditUsername: input.redditUsername,
          encryptedToken: input.encryptedToken,
          encryptedRefreshToken: input.encryptedRefreshToken,
          tokenExpiresAt: input.tokenExpiresAt,
          linkKarma: input.linkKarma,
          commentKarma: input.commentKarma,
          isPrimary: true,
          status: 'CONNECTED',
        },
      })
    })
  }

  getConnection(userId: string, redditUsername: string) {
    return prisma.redditConnection.findUnique({
      where: { userId_redditUsername: { userId, redditUsername } },
    })
  }

  getPrimaryConnection(userId: string) {
    return prisma.redditConnection.findFirst({
      where: { userId, status: 'CONNECTED', isPrimary: true },
    })
  }

  listConnections(userId: string) {
    return prisma.redditConnection.findMany({
      where: { userId },
      orderBy: [{ isPrimary: 'desc' }, { connectedAt: 'desc' }],
    })
  }

  updateToken(input: {
    id: string
    encryptedToken: string
    tokenExpiresAt: Date
    status?: 'CONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED'
  }) {
    return prisma.redditConnection.update({
      where: { id: input.id },
      data: {
        encryptedToken: input.encryptedToken,
        tokenExpiresAt: input.tokenExpiresAt,
        status: input.status ?? 'CONNECTED',
      },
    })
  }

  updateStatus(id: string, status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED') {
    return prisma.redditConnection.update({
      where: { id },
      data: { status },
    })
  }

  findConnectionsExpiringSoon(thresholdDays: number) {
    const thresholdMs = thresholdDays * 24 * 60 * 60 * 1000
    const cutoff = new Date(Date.now() + thresholdMs)
    return prisma.redditConnection.findMany({
      where: {
        status: 'CONNECTED',
        tokenExpiresAt: { lte: cutoff },
      },
    })
  }
}
