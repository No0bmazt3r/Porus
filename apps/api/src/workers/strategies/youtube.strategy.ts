import type { IPublishStrategy, PublishContext } from '../../interfaces/publish.interfaces.js'
import { YoutubeClient } from '../../modules/youtube/youtube.client.js'
import { YoutubeRepository } from '../../modules/youtube/youtube.repository.js'
import { YoutubeService } from '../../modules/youtube/youtube.service.js'

export class YoutubePublishStrategy implements IPublishStrategy {
  private readonly service: YoutubeService

  constructor() {
    this.service = new YoutubeService(new YoutubeRepository(), new YoutubeClient())
  }

  async publish(context: PublishContext): Promise<string> {
    if (!context.mimeType.startsWith('video/')) {
      throw new Error('YouTube only accepts video uploads')
    }

    const title = context.caption?.slice(0, 100) || 'Untitled'
    const result = await this.service.postVideo({
      userId: context.userId,
      title,
      description: context.caption,
      videoUrl: context.mediaUrl,
      privacyStatus: 'public',
    })
    return result.videoUrl ?? result.videoId
  }
}
