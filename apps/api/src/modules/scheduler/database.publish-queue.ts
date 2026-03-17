import type { IPublishQueue, JobStatus, PublishJobData } from '../../interfaces/scheduler.interfaces.js'

export class DatabasePublishQueue implements IPublishQueue {
  async enqueue(data: PublishJobData, _delayMs: number): Promise<string> {
    return data.scheduledPostId
  }

  async remove(_jobId: string): Promise<void> {
    return
  }

  async getStatus(_jobId: string): Promise<JobStatus | null> {
    return null
  }
}