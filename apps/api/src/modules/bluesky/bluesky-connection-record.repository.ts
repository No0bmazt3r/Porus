import { prisma } from '../../shared/prisma.js'

export class BlueskyConnectionRecordRepository {
  async upsertConnection(input: {
    userId: string
    bskyDid: string
    handle?: string
    encryptedToken: string
    encryptedRefreshToken?: string
    tokenExpiresAt?: Date | null
    followersCount?: number
  }) {
    return prisma.$transaction(async (tx) => {
      await tx.blueskyConnection.updateMany({
        where: { userId: input.userId, isPrimary: true },
        data: { isPrimary: false },
      })

      return tx.blueskyConnection.upsert({
        where: { userId_bskyDid: { userId: input.userId, bskyDid: input.bskyDid } },
        update: {
          handle: input.handle,
          encryptedToken: input.encryptedToken,
          encryptedRefreshToken: input.encryptedRefreshToken,
          tokenExpiresAt: input.tokenExpiresAt,
          followersCount: input.followersCount,
          isPrimary: true,
          status: 'CONNECTED',
        },
        create: {
          userId: input.userId,
          bskyDid: input.bskyDid,
          handle: input.handle,
          encryptedToken: input.encryptedToken,
          encryptedRefreshToken: input.encryptedRefreshToken,
          tokenExpiresAt: input.tokenExpiresAt,
          followersCount: input.followersCount,
          isPrimary: true,
          status: 'CONNECTED',
        },
      })
    })
  }

  getConnection(userId: string, bskyDid: string) {
    return prisma.blueskyConnection.findUnique({
      where: { userId_bskyDid: { userId, bskyDid } },
    })
  }

  getPrimaryConnection(userId: string) {
    return prisma.blueskyConnection.findFirst({
      where: { userId, status: 'CONNECTED', isPrimary: true },
    })
  }

  listConnections(userId: string) {
    return prisma.blueskyConnection.findMany({
      where: { userId },
      orderBy: [{ isPrimary: 'desc' }, { connectedAt: 'desc' }],
    })
  }

  updateTokensByConnectionId(input: {
    id: string
    encryptedToken: string
    encryptedRefreshToken?: string
    tokenExpiresAt?: Date | null
    status?: 'CONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED'
  }) {
    return prisma.blueskyConnection.update({
      where: { id: input.id },
      data: {
        encryptedToken: input.encryptedToken,
        encryptedRefreshToken: input.encryptedRefreshToken,
        tokenExpiresAt: input.tokenExpiresAt,
        status: input.status ?? 'CONNECTED',
      },
    })
  }

  updateStatusByConnectionId(
    id: string,
    status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED'
  ) {
    return prisma.blueskyConnection.update({
      where: { id },
      data: { status },
    })
  }

  findConnectionsExpiringSoon(withinDays: number) {
    const threshold = new Date(Date.now() + withinDays * 24 * 60 * 60 * 1000)
    return prisma.blueskyConnection.findMany({
      where: {
        encryptedRefreshToken: { not: null },
        status: { in: ['CONNECTED', 'REFRESH_FAILED'] },
        tokenExpiresAt: { not: null, lte: threshold },
      },
      orderBy: { tokenExpiresAt: 'asc' },
    })
  }
}
