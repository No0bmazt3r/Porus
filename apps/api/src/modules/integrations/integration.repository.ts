import { prisma } from '../../shared/prisma.js'

export class IntegrationRepository {
  async listActiveCatalog() {
    return prisma.integrationProvider.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    })
  }
}
