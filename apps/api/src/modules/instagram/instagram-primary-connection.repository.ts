import { prisma } from '../../shared/prisma.js'

export class InstagramPrimaryConnectionRepository {
  disconnectConnection(userId: string, igUserId: string) {
    return prisma.$transaction(async (transaction) => {
      const disconnectedConnection = await transaction.instagramConnection.update({
        where: {
          userId_igUserId: {
            userId,
            igUserId,
          },
        },
        data: {
          status: 'DISCONNECTED',
          isPrimary: false,
        },
      })

      if (disconnectedConnection.isPrimary) {
        const fallbackConnection = await transaction.instagramConnection.findFirst({
          where: {
            userId,
            status: 'CONNECTED',
          },
          orderBy: [{ connectedAt: 'desc' }],
        })

        if (fallbackConnection) {
          await transaction.instagramConnection.update({
            where: { id: fallbackConnection.id },
            data: { isPrimary: true },
          })
        }
      }

      return disconnectedConnection
    })
  }

  setPrimaryConnection(userId: string, igUserId: string) {
    return prisma.$transaction(async (transaction) => {
      await transaction.instagramConnection.updateMany({
        where: { userId, isPrimary: true },
        data: { isPrimary: false },
      })

      return transaction.instagramConnection.update({
        where: {
          userId_igUserId: {
            userId,
            igUserId,
          },
        },
        data: {
          isPrimary: true,
          status: 'CONNECTED',
        },
      })
    })
  }
}