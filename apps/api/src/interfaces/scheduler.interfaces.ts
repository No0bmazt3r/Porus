import type { LibraryItem, MediaAsset, ScheduledPost, ScheduleStatus } from '@prisma/client'
import type { Tx } from '../shared/db/with-transaction.js'

export type PublishJobData = {
  scheduledPostId: string
  platform: string
}

export type JobStatus = 'waiting' | 'delayed' | 'active' | 'completed' | 'failed'

export type CreateScheduledPostDto = {
  userId: string
  libraryItemId: string
  platform: string
  captionOverride?: string
  scheduledAt: Date
  status: ScheduleStatus
}

export type ScheduledPostWithRelations = ScheduledPost & {
  libraryItem: LibraryItem & {
    asset: MediaAsset
  }
}

export interface IPublishQueue {
  enqueue(data: PublishJobData, delayMs: number): Promise<string>
  remove(jobId: string): Promise<void>
  getStatus(jobId: string): Promise<JobStatus | null>
}

export interface ISchedulerRepository {
  create(data: CreateScheduledPostDto): Promise<ScheduledPost>
  findById(id: string): Promise<ScheduledPost | null>
  findByMonth(userId: string, year: number, month: number, timeZone: string): Promise<ScheduledPost[]>
  findDuePending(limit: number, now: Date): Promise<ScheduledPost[]>
  update(id: string, data: Partial<ScheduledPost>, tx?: Tx): Promise<ScheduledPost>
  claimPending(id: string): Promise<boolean>
  findWithRelations(id: string): Promise<ScheduledPostWithRelations | null>
}
