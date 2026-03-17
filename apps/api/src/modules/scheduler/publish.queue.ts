import { Queue } from 'bullmq'
import type { IPublishQueue, JobStatus, PublishJobData } from '../../interfaces/scheduler.interfaces.js'
import { env } from '../../shared/env.js'

function getRedisConnection() {
  const redis = new URL(env.REDIS_URL)

  return {
    host: redis.hostname,
    port: Number(redis.port || 6379),
    username: redis.username || undefined,
    password: redis.password || undefined,
  }
}

export class PublishQueue implements IPublishQueue {
  private readonly queue = new Queue('instagram-publish', {
    connection: getRedisConnection(),
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
      removeOnComplete: { count: 100 },
      removeOnFail: { count: 200 },
    },
  })

  async enqueue(data: PublishJobData, delayMs: number): Promise<string> {
    const job = await this.queue.add('publish', data, { delay: Math.max(0, delayMs) })
    return job.id ?? data.scheduledPostId
  }

  async remove(jobId: string): Promise<void> {
    const job = await this.queue.getJob(jobId)
    if (job) {
      await job.remove()
    }
  }

  async getStatus(jobId: string): Promise<JobStatus | null> {
    const job = await this.queue.getJob(jobId)
    if (!job) {
      return null
    }

    return (await job.getState()) as JobStatus
  }
}
