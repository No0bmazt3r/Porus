import type { ILibraryRepository } from '../../interfaces/library.interfaces.js'
import type { IPublishQueue, ISchedulerRepository } from '../../interfaces/scheduler.interfaces.js'

const INSTAGRAM_MIN_SCHEDULE_MS = 10 * 60 * 1000
const INSTAGRAM_MAX_SCHEDULE_MS = 75 * 24 * 60 * 60 * 1000

export class SchedulerService {
  constructor(
    private readonly repository: ISchedulerRepository,
    private readonly libraryRepository: ILibraryRepository,
    private readonly queue: IPublishQueue
  ) {}

  async schedulePost(
    userId: string,
    dto: {
      libraryItemId: string
      platform: string
      captionOverride?: string
      scheduledAt: Date
    }
  ) {
    this.validateScheduleTime(dto.scheduledAt)

    const item = await this.libraryRepository.findById(dto.libraryItemId)
    if (!item || item.userId !== userId) {
      throw new Error('Library item not found')
    }

    if (item.status !== 'DRAFT') {
      throw new Error('Item must be in DRAFT status to schedule')
    }

    const post = await this.repository.create({
      ...dto,
      userId,
      status: 'PENDING',
    })

    const delayMs = dto.scheduledAt.getTime() - Date.now()
    const jobId = await this.queue.enqueue(
      {
        scheduledPostId: post.id,
        platform: dto.platform,
      },
      delayMs
    )

    const updated = await this.repository.update(post.id, { jobId })
    await this.libraryRepository.updateStatus(item.id, 'SCHEDULED')

    return updated
  }

  async reschedulePost(postId: string, userId: string, newScheduledAt: Date) {
    this.validateScheduleTime(newScheduledAt)

    const post = await this.repository.findById(postId)
    if (!post || post.userId !== userId) {
      throw new Error('Post not found')
    }

    if (post.status !== 'PENDING') {
      throw new Error('Only PENDING posts can be rescheduled')
    }

    if (post.jobId) {
      await this.queue.remove(post.jobId)
    }

    const delayMs = newScheduledAt.getTime() - Date.now()
    const jobId = await this.queue.enqueue(
      {
        scheduledPostId: post.id,
        platform: post.platform,
      },
      delayMs
    )

    return this.repository.update(post.id, {
      scheduledAt: newScheduledAt,
      jobId,
    })
  }

  async cancelPost(postId: string, userId: string) {
    const post = await this.repository.findById(postId)
    if (!post || post.userId !== userId) {
      throw new Error('Post not found')
    }

    if (post.status !== 'PENDING') {
      throw new Error('Only PENDING posts can be cancelled')
    }

    if (post.jobId) {
      await this.queue.remove(post.jobId)
    }

    await this.repository.update(post.id, { status: 'CANCELLED' })
    await this.libraryRepository.updateStatus(post.libraryItemId, 'DRAFT')
  }

  async getCalendarPosts(userId: string, year: number, month: number) {
    return this.repository.findByMonth(userId, year, month)
  }

  async getPostStatus(postId: string, userId: string) {
    const post = await this.repository.findById(postId)
    if (!post || post.userId !== userId) {
      throw new Error('Post not found')
    }

    const liveQueueStatus = post.jobId ? await this.queue.getStatus(post.jobId) : null

    return {
      ...post,
      liveQueueStatus,
    }
  }

  private validateScheduleTime(scheduledAt: Date) {
    const now = Date.now()
    const target = scheduledAt.getTime()

    if (target - now < INSTAGRAM_MIN_SCHEDULE_MS) {
      throw Object.assign(new Error('Post must be scheduled at least 10 minutes in the future'), {
        statusCode: 422,
      })
    }

    if (target - now > INSTAGRAM_MAX_SCHEDULE_MS) {
      throw Object.assign(
        new Error('Post cannot be scheduled more than 75 days in the future'),
        {
          statusCode: 422,
        }
      )
    }
  }
}
