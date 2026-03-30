import { prisma } from '../../shared/prisma.js'

export class MastodonPrimaryConnectionRepository {
  disconnectConnection(userId: string, mastodonAccountId: string, instanceUrl: string) {
    return prisma.$transaction(async (tx) => {
      const disconnected = await tx.mastodonConnection.update({
        where: {
          userId_mastodonAccountId_instanceUrl: { userId, mastodonAccountId, instanceUrl },
        },
        data: { status: 'DISCONNECTED', isPrimary: false },
      })

      if (disconnected.isPrimary) {
        const fallback = await tx.mastodonConnection.findFirst({
          where: { userId, status: 'CONNECTED' },
          orderBy: { connectedAt: 'desc' },
        })

        if (fallback) {
          await tx.mastodonConnection.update({
            where: { id: fallback.id },
            data: { isPrimary: true },
          })
        }
      }

      return disconnected
    })
  }

  setPrimaryConnection(userId: string, mastodonAccountId: string, instanceUrl: string) {
    return prisma.$transaction(async (tx) => {
      await tx.mastodonConnection.updateMany({
        where: { userId, isPrimary: true },
        data: { isPrimary: false },
      })

      return tx.mastodonConnection.update({
        where: {
          userId_mastodonAccountId_instanceUrl: { userId, mastodonAccountId, instanceUrl },
        },
        data: { isPrimary: true, status: 'CONNECTED' },
      })
    })
  }
}
