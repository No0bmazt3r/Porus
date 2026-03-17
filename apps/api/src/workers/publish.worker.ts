import { Worker, type Job } from 'bullmq'
import type { PublishJobData } from '../interfaces/scheduler.interfaces.js'
import { env } from '../shared/env.js'
import { ScheduledPostProcessor } from '../modules/scheduler/scheduled-post.processor.js'

function getRedisConnection() {
  const redis = new URL(env.REDIS_URL)

  return {
    host: redis.hostname,
    port: Number(redis.port || 6379),
    username: redis.username || undefined,
    password: redis.password || undefined,
  }
}

export class PublishWorker {
  private readonly worker: Worker<PublishJobData>
  private readonly processor: ScheduledPostProcessor

  constructor(processor: ScheduledPostProcessor) {
    this.processor = processor

    this.worker = new Worker<PublishJobData>(
      'instagram-publish',
      async (job) => this.process(job),
      {
        connection: getRedisConnection(),
        concurrency: 5,
      }
    )
  }

  async close(): Promise<void> {
    await this.worker.close()
  }

  private async process(job: Job<PublishJobData>): Promise<void> {
    await this.processor.processScheduledPost(job.data.scheduledPostId, {
      markFailureFinal: false,
    })
  }
}
