import { Worker, type Job } from 'bullmq'
import type { ILibraryRepository } from '../interfaces/library.interfaces.js'
import type { PublishJobData } from '../interfaces/scheduler.interfaces.js'
import type { ISchedulerRepository } from '../interfaces/scheduler.interfaces.js'
import { env } from '../shared/env.js'
import { MediaService } from '../modules/media/media.service.js'
import { PublishStrategyRegistry } from './strategies/strategy.registry.js'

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

  constructor(
    private readonly strategyRegistry: PublishStrategyRegistry,
    private readonly schedulerRepository: ISchedulerRepository,
    private readonly libraryRepository: ILibraryRepository,
    private readonly mediaService: MediaService
  ) {
    this.worker = new Worker<PublishJobData>(
      'instagram-publish',
      async (job) => this.process(job),
      {
        connection: getRedisConnection(),
        concurrency: 5,
      }
    )

    this.worker.on('failed', async (job, error) => {
      await this.onFailed(job, error)
    })
  }

  async close(): Promise<void> {
    await this.worker.close()
  }

  private async process(job: Job<PublishJobData>): Promise<void> {
    const { scheduledPostId, platform } = job.data

    // 1) Load full scheduled post context needed for publication.
    const post = await this.schedulerRepository.findWithRelations(scheduledPostId)

    if (!post) {
      throw new Error(`Scheduled post not found: ${scheduledPostId}`)
    }

    // 2) Mark DB status before external side effects.
    await this.schedulerRepository.update(post.id, {
      status: 'PROCESSING',
      attemptCount: post.attemptCount + 1,
    })

    // 3) Resolve platform strategy and generate short-lived media URL.
    const strategy = this.strategyRegistry.get(platform)
    const mediaUrl = await this.mediaService.getPresignedDownload(post.libraryItem.asset.key)

    // 4) Publish through selected strategy.
    await strategy.publish({
      userId: post.userId,
      mediaUrl,
      caption: post.captionOverride ?? post.libraryItem.caption ?? '',
      mimeType: post.libraryItem.asset.mimeType,
      platform,
    })

    // 5) Mark schedule and library item as complete.
    await this.schedulerRepository.update(post.id, {
      status: 'DONE',
      publishedAt: new Date(),
      errorMessage: null,
    })

    await this.libraryRepository.updateStatus(post.libraryItemId, 'POSTED')
  }

  private async onFailed(job: Job<PublishJobData> | undefined, error: Error): Promise<void> {
    if (!job) {
      return
    }

    // Final failure handler runs after BullMQ retries are exhausted.
    const scheduledPostId = job.data.scheduledPostId
    const post = await this.schedulerRepository.findById(scheduledPostId)

    await this.schedulerRepository.update(scheduledPostId, {
      status: 'FAILED',
      errorMessage: error.message,
    })

    if (post) {
      await this.libraryRepository.updateStatus(post.libraryItemId, 'FAILED')
    }
  }
}
