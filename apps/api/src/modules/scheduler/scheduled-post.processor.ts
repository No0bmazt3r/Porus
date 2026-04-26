import type { PrismaClient } from '@prisma/client'
import type { ILibraryRepository } from '../../interfaces/library.interfaces.js'
import type { ISchedulerRepository, ScheduledPostWithRelations } from '../../interfaces/scheduler.interfaces.js'
import { MediaService } from '../media/media.service.js'
import { PublishStrategyRegistry } from '../../workers/strategies/strategy.registry.js'
import { NotificationsRepository } from '../notifications/notifications.repository.js'
import { withTransaction } from '../../shared/db/with-transaction.js'
import { logger } from '../../shared/logger.js'

const log = logger.child({ module: 'scheduler-processor' })

export class ScheduledPostProcessor {
  constructor(
    private readonly strategyRegistry: PublishStrategyRegistry,
    private readonly schedulerRepository: ISchedulerRepository,
    private readonly libraryRepository: ILibraryRepository,
    private readonly mediaService: MediaService,
    private readonly notificationsRepository: NotificationsRepository,
    private readonly prisma: PrismaClient
  ) {}

  async processScheduledPost(
    scheduledPostId: string,
    options: { markFailureFinal?: boolean } = {}
  ): Promise<boolean> {
    const { markFailureFinal = true } = options
    const claimed = await this.schedulerRepository.claimPending(scheduledPostId)

    if (!claimed) {
      return false
    }

    const post = await this.schedulerRepository.findWithRelations(scheduledPostId)

    if (!post) {
      throw new Error(`Scheduled post not found: ${scheduledPostId}`)
    }

    try {
      await this.incrementAttempt(post)

      await this.publishAutomatically(post)
      return true
    } catch (error) {
      if (markFailureFinal) {
        await this.markFailed(post, error)
      }

      throw error
    }
  }

  async processDuePosts(limit: number, now = new Date()) {
    const duePosts = await this.schedulerRepository.findDuePending(limit, now)
    let processed = 0
    let succeeded = 0
    let failed = 0

    for (const post of duePosts) {
      processed += 1

      try {
        await this.processScheduledPost(post.id)
        succeeded += 1
      } catch {
        failed += 1
      }
    }

    return {
      processed,
      succeeded,
      failed,
      scanned: duePosts.length,
    }
  }

  private async incrementAttempt(post: ScheduledPostWithRelations) {
    await this.schedulerRepository.update(post.id, {
      attemptCount: post.attemptCount + 1,
    })
  }

  private async publishAutomatically(post: ScheduledPostWithRelations) {
    const strategy = this.strategyRegistry.get(post.platform)
    const libraryAssetIds = post.libraryItem.assetIds.length > 0
      ? post.libraryItem.assetIds
      : [post.libraryItem.assetId]

    const mediaItems = await this.mediaService.getPublishableMediaByAssetIds(
      post.userId,
      libraryAssetIds
    )

    const mediaUrl = mediaItems[0].url
    const mimeType = mediaItems[0].mimeType

    // Network call to platform API stays OUTSIDE the transaction —
    // never hold a DB transaction open across an external request.
    await strategy.publish({
      userId: post.userId,
      mediaUrl,
      mediaUrls: mediaItems.map((item) => item.url),
      caption: post.captionOverride ?? post.libraryItem.caption ?? '',
      mimeType,
      mimeTypes: mediaItems.map((item) => item.mimeType),
      platform: post.platform,
    })

    const platform = post.platform.charAt(0).toUpperCase() + post.platform.slice(1)

    await withTransaction(this.prisma, async (tx) => {
      await this.schedulerRepository.update(
        post.id,
        { status: 'DONE', publishedAt: new Date(), errorMessage: null },
        tx
      )
      await this.libraryRepository.updateStatus(post.libraryItemId, 'POSTED', tx)
      await this.notificationsRepository.create(
        {
          userId: post.userId,
          type: 'POST_PUBLISHED',
          title: `Post published to ${platform}`,
          body: `Your scheduled post has been published successfully to ${platform}.`,
        },
        tx
      )
    })
  }

  private async markFailed(post: ScheduledPostWithRelations, error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown publish error'
    const platform = post.platform.charAt(0).toUpperCase() + post.platform.slice(1)

    try {
      await withTransaction(this.prisma, async (tx) => {
        await this.schedulerRepository.update(
          post.id,
          { status: 'FAILED', errorMessage: message },
          tx
        )
        await this.libraryRepository.updateStatus(post.libraryItemId, 'FAILED', tx)
        await this.notificationsRepository.create(
          {
            userId: post.userId,
            type: 'POST_FAILED',
            title: `Post failed on ${platform}`,
            body: `Your scheduled post could not be published to ${platform}. ${message}`,
          },
          tx
        )
      })
    } catch (failureRecordingError) {
      log.error(
        { err: failureRecordingError, scheduledPostId: post.id, originalError: message },
        'failed to record post failure'
      )
    }
  }
}
