import { prisma } from '../../shared/prisma.js'

export class BlueskyPrimaryConnectionRepository {
  disconnectConnection(userId: string, bskyDid: string) {
    return prisma.$transaction(async (tx) => {
      const disconnected = await tx.blueskyConnection.update({
        where: { userId_bskyDid: { userId, bskyDid } },
        data: { status: 'DISCONNECTED', isPrimary: false },
      })

      if (disconnected.isPrimary) {
        const fallback = await tx.blueskyConnection.findFirst({
          where: { userId, status: 'CONNECTED' },
          orderBy: { connectedAt: 'desc' },
        })

        if (fallback) {
          await tx.blueskyConnection.update({
            where: { id: fallback.id },
            data: { isPrimary: true },
          })
        }
      }

      return disconnected
    })
  }

  setPrimaryConnection(userId: string, bskyDid: string) {
    return prisma.$transaction(async (tx) => {
      await tx.blueskyConnection.updateMany({
        where: { userId, isPrimary: true },
        data: { isPrimary: false },
      })

      return tx.blueskyConnection.update({
        where: { userId_bskyDid: { userId, bskyDid } },
        data: { isPrimary: true, status: 'CONNECTED' },
      })
    })
  }
}
