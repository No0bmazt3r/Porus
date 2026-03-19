import type { ILibraryRepository } from '../../interfaces/library.interfaces.js'
import type { ISchedulerRepository, ScheduledPostWithRelations } from '../../interfaces/scheduler.interfaces.js'
import type {
  INotificationService,
  IPushSubscriptionRepository,
} from '../../interfaces/notification.interfaces.js'
import { MediaService } from '../media/media.service.js'
import { PublishStrategyRegistry } from '../../workers/strategies/strategy.registry.js'

export class ScheduledPostProcessor {
  constructor(
    private readonly strategyRegistry: PublishStrategyRegistry,
    private readonly schedulerRepository: ISchedulerRepository,
    private readonly libraryRepository: ILibraryRepository,
    private readonly mediaService: MediaService,
    private readonly notificationService: INotificationService,
    private readonly pushSubscriptionRepository: IPushSubscriptionRepository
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

      if (post.hasMusic) {
        await this.processMusicReminderPost(post)
        return true
      }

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

  private async processMusicReminderPost(post: ScheduledPostWithRelations) {
    const subscription = await this.pushSubscriptionRepository.getUserPushSubscription(post.userId)

    if (!subscription) {
      throw new Error(`Push notification subscription missing. Music posts require you to enable notifications in your browser/app settings to receive the manual posting reminder.`)
    }

    const result = await this.notificationService.sendMusicPostReminder({
      scheduledPostId: post.id,
      userId: post.userId,
      platform: post.platform,
      caption: post.captionOverride ?? post.libraryItem.caption ?? '',
      scheduledAtIso: post.scheduledAt.toISOString(),
      subscription,
    })

    if (result.status === 'SKIPPED') {
      throw new Error(result.message ?? 'Notification channel is not configured')
    }

    if (result.status === 'QUEUED_RETRY') {
      await this.schedulerRepository.update(post.id, {
        status: 'PROCESSING',
        errorMessage: result.message ?? 'Reminder delivery queued for retry',
      })
      return
    }

    await this.schedulerRepository.update(post.id, {
      status: 'NOTIFIED',
      notifiedAt: new Date(),
      errorMessage: null,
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

    console.log(`[Publishing] Platform: ${post.platform}, URLs: ${mediaItems.map(m => m.url).join(', ')}, MIME types: ${mediaItems.map(m => m.mimeType).join(', ')}`)

    await strategy.publish({
      userId: post.userId,
      mediaUrl,
      mediaUrls: mediaItems.map((item) => item.url),
      caption: post.captionOverride ?? post.libraryItem.caption ?? '',
      mimeType,
      mimeTypes: mediaItems.map((item) => item.mimeType),
      platform: post.platform,
    })

    await this.schedulerRepository.update(post.id, {
      status: 'DONE',
      publishedAt: new Date(),
      errorMessage: null,
    })

    await this.libraryRepository.updateStatus(post.libraryItemId, 'POSTED')
  }

  private async markFailed(post: ScheduledPostWithRelations, error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown publish error'

    await this.schedulerRepository.update(post.id, {
      status: 'FAILED',
      errorMessage: message,
    })

    await this.libraryRepository.updateStatus(post.libraryItemId, 'FAILED')
  }
}
