import { prisma } from '../../shared/prisma.js'

export class MastodonConnectionRecordRepository {
  async upsertConnection(input: {
    userId: string
    mastodonAccountId: string
    instanceUrl: string
    encryptedToken: string
    username?: string
    displayName?: string
    followersCount?: number
  }) {
    return prisma.$transaction(async (tx) => {
      await tx.mastodonConnection.updateMany({
        where: { userId: input.userId, isPrimary: true },
        data: { isPrimary: false },
      })

      return tx.mastodonConnection.upsert({
        where: {
          userId_mastodonAccountId_instanceUrl: {
            userId: input.userId,
            mastodonAccountId: input.mastodonAccountId,
            instanceUrl: input.instanceUrl,
          },
        },
        update: {
          encryptedToken: input.encryptedToken,
          username: input.username,
          displayName: input.displayName,
          followersCount: input.followersCount,
          isPrimary: true,
          status: 'CONNECTED',
        },
        create: {
          userId: input.userId,
          mastodonAccountId: input.mastodonAccountId,
          instanceUrl: input.instanceUrl,
          encryptedToken: input.encryptedToken,
          username: input.username,
          displayName: input.displayName,
          followersCount: input.followersCount,
          isPrimary: true,
          status: 'CONNECTED',
        },
      })
    })
  }

  getConnection(userId: string, mastodonAccountId: string, instanceUrl: string) {
    return prisma.mastodonConnection.findUnique({
      where: {
        userId_mastodonAccountId_instanceUrl: { userId, mastodonAccountId, instanceUrl },
      },
    })
  }

  getPrimaryConnection(userId: string) {
    return prisma.mastodonConnection.findFirst({
      where: { userId, status: 'CONNECTED', isPrimary: true },
    })
  }

  listConnections(userId: string) {
    return prisma.mastodonConnection.findMany({
      where: { userId },
      orderBy: [{ isPrimary: 'desc' }, { connectedAt: 'desc' }],
    })
  }

  updateTokenByConnectionId(input: {
    id: string
    encryptedToken: string
    status?: 'CONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED'
  }) {
    return prisma.mastodonConnection.update({
      where: { id: input.id },
      data: {
        encryptedToken: input.encryptedToken,
        status: input.status ?? 'CONNECTED',
      },
    })
  }

  updateStatusByConnectionId(
    id: string,
    status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED'
  ) {
    return prisma.mastodonConnection.update({
      where: { id },
      data: { status },
    })
  }

  updateFollowerCount(id: string, followersCount: number) {
    return prisma.mastodonConnection.update({
      where: { id },
      data: { followersCount },
    })
  }

  findByStatus(status: 'CONNECTED' | 'DISCONNECTED' | 'TOKEN_EXPIRED' | 'REFRESH_FAILED') {
    return prisma.mastodonConnection.findMany({
      where: { status },
    })
  }
}
