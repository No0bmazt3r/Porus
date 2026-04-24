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
      where: { userId, status: 'CONNECTED' },
    })
    return count > 0
  }

  async hasBlueskyConnection(userId: string) {
    const count = await prisma.blueskyConnection.count({
      where: { userId, status: 'CONNECTED' },
    })
    return count > 0
  }

  async hasMastodonConnection(userId: string) {
    const count = await prisma.mastodonConnection.count({
      where: { userId, status: 'CONNECTED' },
    })
    return count > 0
  }

  async hasRedditConnection(userId: string) {
    const count = await prisma.redditConnection.count({
      where: { userId, status: 'CONNECTED' },
    })
    return count > 0
  }

  async hasTumblrConnection(userId: string) {
    const count = await prisma.tumblrConnection.count({
      where: { userId, status: 'CONNECTED' },
    })
    return count > 0
  }

  async hasPinterestConnection(userId: string) {
    const count = await prisma.pinterestConnection.count({
      where: { userId, status: 'CONNECTED' },
    })
    return count > 0
  }

  async hasYoutubeConnection(userId: string) {
    const count = await prisma.youtubeConnection.count({
      where: { userId, status: 'CONNECTED' },
    })
    return count > 0
  }

  async hasFacebookConnection(userId: string) {
    const count = await prisma.facebookConnection.count({
      where: { userId, status: 'CONNECTED' },
    })
    return count > 0
  }
}
