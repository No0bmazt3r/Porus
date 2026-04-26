import cron from 'node-cron'
import { prisma } from '../shared/prisma.js'
import { logger } from '../shared/logger.js'

const log = logger.child({ module: 'scheduler-status-sync' })

export async function runStatusSyncJob() {
  const stalePosts = await prisma.scheduledPost.findMany({
    where: {
      status: 'PROCESSING',
      updatedAt: { lt: new Date(Date.now() - 30 * 60 * 1000) },
    },
    select: { id: true },
  })

  await Promise.all(
    stalePosts.map((post) =>
      prisma.scheduledPost.update({
        where: { id: post.id },
        data: { status: 'FAILED', errorMessage: 'Timed out - marked stale by sync job' },
      })
    )
  )

  if (stalePosts.length > 0) {
    console.warn('[scheduler] status sync marked stale jobs as failed', { count: stalePosts.length })
  }

  return { marked: stalePosts.length }
}

export function scheduleStatusSyncJob() {
  return cron.schedule('*/5 * * * *', async () => {
    const stalePosts = await prisma.scheduledPost.findMany({
      where: {
        status: 'PROCESSING',
        updatedAt: {
          lt: new Date(Date.now() - 30 * 60 * 1000),
        },
      },
      select: { id: true },
    })

    await Promise.all(
      stalePosts.map((post) =>
        prisma.scheduledPost.update({
          where: { id: post.id },
          data: {
            status: 'FAILED',
            errorMessage: 'Timed out - marked stale by sync job',
          },
        })
      )
    )

    if (stalePosts.length > 0) {
      log.warn({ count: stalePosts.length }, 'status sync marked stale jobs as failed')
    }
  })
}
