import cron from 'node-cron'
import { prisma } from '../shared/prisma.js'
import { logger } from '../shared/logger.js'

const log = logger.child({ module: 'media-quota-check' })

export async function runQuotaCheckJob() {
  const grouped = await prisma.mediaAsset.groupBy({
    by: ['userId'],
    where: { status: { not: 'DELETED' } },
    _sum: { size: true },
  })

  const approachingLimit = grouped.filter((entry) => {
    const used = entry._sum.size ?? 0
    return used >= 400 * 1024 * 1024
  })

  if (approachingLimit.length > 0) {
    console.info('[media] users approaching quota threshold', { count: approachingLimit.length })
  }

  return { flagged: approachingLimit.length }
}

export function scheduleQuotaCheckJob() {
  return cron.schedule('0 * * * *', async () => {
    const grouped = await prisma.mediaAsset.groupBy({
      by: ['userId'],
      where: { status: { not: 'DELETED' } },
      _sum: { size: true },
    })

    const approachingLimit = grouped.filter((entry) => {
      const used = entry._sum.size ?? 0
      return used >= 400 * 1024 * 1024
    })

    if (approachingLimit.length > 0) {
      log.info({ count: approachingLimit.length }, 'users approaching quota threshold')
    }
  })
}
