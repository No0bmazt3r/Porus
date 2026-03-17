import { prisma } from '../../shared/prisma.js'

export class IntegrationRepository {
  async listActiveCatalog() {
    return prisma.integrationProvider.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    })
  }

  async hasInstagramConnection(userId: string) {
    const count = await prisma.instagramConnection.count({
      where: {
        userId,
        status: 'CONNECTED',
      },
    })

    return count > 0
  }
}
