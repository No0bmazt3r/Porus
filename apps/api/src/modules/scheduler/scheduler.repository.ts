import type { ScheduledPost } from '@prisma/client'
import type {
  CreateScheduledPostDto,
  ISchedulerRepository,
  ScheduledPostWithRelations,
} from '../../interfaces/scheduler.interfaces.js'
import { prisma } from '../../shared/prisma.js'

export class SchedulerRepository implements ISchedulerRepository {
  async create(data: CreateScheduledPostDto): Promise<ScheduledPost> {
    return prisma.scheduledPost.create({ data })
  }

  async findById(id: string): Promise<ScheduledPost | null> {
    return prisma.scheduledPost.findUnique({ where: { id } })
  }

  async findByMonth(userId: string, year: number, month: number): Promise<ScheduledPost[]> {
    const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0))
    const end = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0))

    return prisma.scheduledPost.findMany({
      where: {
        userId,
        scheduledAt: {
          gte: start,
          lt: end,
        },
      },
      orderBy: { scheduledAt: 'asc' },
    })
  }

  async findDuePending(limit: number, now: Date): Promise<ScheduledPost[]> {
    return prisma.scheduledPost.findMany({
      where: {
        status: 'PENDING',
        scheduledAt: {
          lte: now,
        },
      },
      orderBy: { scheduledAt: 'asc' },
      take: limit,
    })
  }

  async update(id: string, data: Partial<ScheduledPost>): Promise<ScheduledPost> {
    return prisma.scheduledPost.update({
      where: { id },
      data,
    })
  }

  async claimPending(id: string): Promise<boolean> {
    const result = await prisma.scheduledPost.updateMany({
      where: {
        id,
        status: 'PENDING',
      },
      data: {
        status: 'PROCESSING',
      },
    })

    return result.count > 0
  }

  async findWithRelations(id: string): Promise<ScheduledPostWithRelations | null> {
    return prisma.scheduledPost.findUnique({
      where: { id },
      include: {
        libraryItem: {
          include: {
            asset: true,
          },
        },
      },
    })
  }
}
