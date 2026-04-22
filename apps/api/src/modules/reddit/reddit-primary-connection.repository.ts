import { prisma } from '../../shared/prisma.js'

export class RedditPrimaryConnectionRepository {
  disconnectConnection(userId: string, redditUsername: string) {
    return prisma.$transaction(async (tx) => {
      const disconnected = await tx.redditConnection.update({
        where: { userId_redditUsername: { userId, redditUsername } },
        data: { status: 'DISCONNECTED', isPrimary: false },
      })

      if (disconnected.isPrimary) {
        const fallback = await tx.redditConnection.findFirst({
          where: { userId, status: 'CONNECTED' },
          orderBy: { connectedAt: 'desc' },
        })

        if (fallback) {
          await tx.redditConnection.update({
            where: { id: fallback.id },
            data: { isPrimary: true },
          })
        }
      }

      return disconnected
    })
  }

  setPrimaryConnection(userId: string, redditUsername: string) {
    return prisma.$transaction(async (tx) => {
      await tx.redditConnection.updateMany({
        where: { userId, isPrimary: true },
        data: { isPrimary: false },
      })

      return tx.redditConnection.update({
        where: { userId_redditUsername: { userId, redditUsername } },
        data: { isPrimary: true, status: 'CONNECTED' },
      })
    })
  }
}
