import type { ScheduledPost } from '@prisma/client'
import type {
  CreateScheduledPostDto,
  ISchedulerRepository,
  ScheduledPostWithRelations,
} from '../../interfaces/scheduler.interfaces.js'
import { prisma } from '../../shared/prisma.js'
import type { Tx } from '../../shared/db/with-transaction.js'

function getTimeZoneOffsetMs(date: Date, timeZone: string): number {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  })

  const parts = formatter.formatToParts(date)
  const values = new Map(parts.map((part) => [part.type, part.value]))
  const year = Number(values.get('year'))
  const month = Number(values.get('month'))
  const day = Number(values.get('day'))
  const hour = Number(values.get('hour'))
  const minute = Number(values.get('minute'))
  const second = Number(values.get('second'))

  const asUtc = Date.UTC(year, month - 1, day, hour, minute, second)
  return asUtc - date.getTime()
}

function zonedDateTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  timeZone: string
): Date {
  let utcMs = Date.UTC(year, month - 1, day, hour, minute, second, 0)

  // A couple of passes handles DST transitions safely for month boundaries.
  for (let i = 0; i < 3; i += 1) {
    const offsetMs = getTimeZoneOffsetMs(new Date(utcMs), timeZone)
    utcMs -= offsetMs
  }

  return new Date(utcMs)
}

export class SchedulerRepository implements ISchedulerRepository {
  async create(data: CreateScheduledPostDto): Promise<ScheduledPost> {
    return prisma.scheduledPost.create({ data })
  }

  async findById(id: string): Promise<ScheduledPost | null> {
    return prisma.scheduledPost.findUnique({ where: { id } })
  }

  async findByMonth(
    userId: string,
    year: number,
    month: number,
    timeZone: string
  ): Promise<ScheduledPost[]> {
    const normalizedMonth = month >= 1 && month <= 12 ? month : 1
    const nextMonth = normalizedMonth === 12 ? 1 : normalizedMonth + 1
    const nextMonthYear = normalizedMonth === 12 ? year + 1 : year

    const start = zonedDateTimeToUtc(year, normalizedMonth, 1, 0, 0, 0, timeZone)
    const end = zonedDateTimeToUtc(nextMonthYear, nextMonth, 1, 0, 0, 0, timeZone)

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

  async update(id: string, data: Partial<ScheduledPost>, tx?: Tx): Promise<ScheduledPost> {
    const client = tx ?? prisma
    return client.scheduledPost.update({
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
