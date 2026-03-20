import { Router } from 'express'
import { z } from 'zod'
import { getAuthUser } from '../../middleware/auth.middleware.js'
import { asyncHandler } from '../../middleware/async-handler.js'
import type { ISchedulerRepository } from '../../interfaces/scheduler.interfaces.js'
import type { PrismaClient } from '@prisma/client'

const analyticsRangeSchema = z.enum(['7days', 'monthly'])

export function createAnalyticsRouter(
  schedulerRepository: ISchedulerRepository,
  prisma: PrismaClient
): Router {
  const router = Router()

  router.get('/overview/:range', asyncHandler(async (req, res) => {
    const user = getAuthUser(res)
    const range = analyticsRangeSchema.parse(req.params.range)
    
    const now = new Date()
    const daysBack = range === '7days' ? 7 : 30
    const futureDate = new Date(now.getTime() + daysBack * 24 * 60 * 60 * 1000)

    // Get scheduled posts count for next period
    const scheduledPostsCount = await schedulerRepository.findByMonth(
      user.id,
      now.getFullYear(),
      now.getMonth() + 1,
      'UTC'
    )
    const scheduledCount = scheduledPostsCount.filter(
      (post) => post.scheduledAt >= now && post.scheduledAt <= futureDate && post.status === 'PENDING'
    ).length

    // For now, return placeholder data structure
    // TODO: Connect to real analytics data source
    const data = {
      totalLikes: range === '7days' ? '12,458' : '52,140',
      engagementRate: range === '7days' ? '7.4%' : '8.2%',
      engagementTrend: range === '7days' ? '7%' : '12%',
      followersGrowth: range === '7days' ? '+2,350' : '+9,820',
      scheduledPosts: scheduledCount.toString(),
    }

    res.status(200).json({ data })
  }))

  router.get('/upcoming-posts', asyncHandler(async (_req, res) => {
    const user = getAuthUser(res)
    const now = new Date()
    const futureDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

    const posts = await schedulerRepository.findByMonth(
      user.id,
      now.getFullYear(),
      now.getMonth() + 1,
      'UTC'
    )

    // Get library items for titles
    const upcomingPostIds = posts
      .filter((post) => post.scheduledAt >= now && post.scheduledAt <= futureDate && post.status === 'PENDING')
      .sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime())
      .slice(0, 6)
      .map((p) => p.id)

    const libraryItems = await prisma.libraryItem.findMany({
      where: {
        scheduledPosts: {
          some: {
            id: {
              in: upcomingPostIds,
            },
          },
        },
      },
    })

    const libraryItemMap = new Map(libraryItems.map((item) => [item.id, item.title]))

    const upcomingPosts = posts
      .filter((post) => post.scheduledAt >= now && post.scheduledAt <= futureDate && post.status === 'PENDING')
      .sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime())
      .slice(0, 6)
      .map((post) => ({
        id: post.id,
        title: libraryItemMap.get(post.libraryItemId) || 'Untitled',
        date: post.scheduledAt.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }),
        platform: post.platform.charAt(0).toUpperCase() + post.platform.slice(1),
      }))

    res.status(200).json({ data: upcomingPosts })
  }))

  return router
}
