import { prisma } from '../../shared/prisma.js'

export class InstagramConnectionRecordRepository {
  async upsertConnection(input: {
    userId: string
    igUserId: string
    pageId: string
    pageName?: string
    encryptedToken: string
    tokenType: 'USER' | 'PAGE'
    tokenExpiresAt: Date | null
    username?: string
    name?: string
    followersCount?: number
  }) {
    return prisma.$transaction(async (transaction) => {
      await transaction.instagramConnection.updateMany({
        where: { userId: input.userId, isPrimary: true },
        data: { isPrimary: false },
      })

      return transaction.instagramConnection.upsert({
        where: {
          userId_igUserId: {
            userId: input.userId,
            igUserId: input.igUserId,
          },
        },
        update: {
          pageId: input.pageId,
          pageName: input.pageName,
          encryptedToken: input.encryptedToken,
          tokenType: input.tokenType,
          tokenExpiresAt: input.tokenExpiresAt,
          username: input.username,
          name: input.name,
          followersCount: input.followersCount,
          isPrimary: true,
          status: 'CONNECTED',
        },
        create: {
          userId: input.userId,
          igUserId: input.igUserId,
          pageId: input.pageId,
          pageName: input.pageName,
          encryptedToken: input.encryptedToken,
          tokenType: input.tokenType,
          tokenExpiresAt: input.tokenExpiresAt,
          username: input.username,
          name: input.name,
          followersCount: input.followersCount,
          isPrimary: true,
          status: 'CONNECTED',
        },
      })
    })
  }

  getConnection(userId: string, igUserId: string) {
    return prisma.instagramConnection.findUnique({
      where: {
        userId_igUserId: { userId, igUserId },
      },
    })
  }

  getPrimaryConnection(userId: string) {
    return prisma.instagramConnection.findFirst({
      where: {
        userId,
        status: 'CONNECTED',
        isPrimary: true,
      },
    })
  }

  listConnections(userId: string) {
    return prisma.instagramConnection.findMany({
      where: { userId },
      orderBy: [{ isPrimary: 'desc' }, { connectedAt: 'desc' }],
    })
  }

  updateConnectionToken(input: {
    userId: string
    igUserId: string
    encryptedToken: string
    tokenExpiresAt: Date | null
    status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED'
  }) {
    return prisma.instagramConnection.update({
      where: {
        userId_igUserId: {
          userId: input.userId,
          igUserId: input.igUserId,
        },
      },
      data: {
        encryptedToken: input.encryptedToken,
        tokenExpiresAt: input.tokenExpiresAt,
        status: input.status,
      },
    })
  }
}