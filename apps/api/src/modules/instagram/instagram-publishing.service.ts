import { InstagramClient } from './instagram.client.js'
import { InstagramMediaPollingService } from './instagram-media-polling.service.js'
import { InstagramPostPublishingService } from './instagram-post-publishing.service.js'
import { InstagramPostSchedulingService } from './instagram-post-scheduling.service.js'
import { InstagramRepository } from './instagram.repository.js'
import {
  type PostCarouselInput,
  type PostImageInput,
  type PostVideoInput,
  type SchedulePostInput,
} from './instagram.types.js'

export class InstagramPublishingService {
  private readonly postPublishingService: InstagramPostPublishingService
  private readonly postSchedulingService: InstagramPostSchedulingService

  constructor(repository: InstagramRepository, client: InstagramClient) {
    const mediaPollingService = new InstagramMediaPollingService(client)

    this.postPublishingService = new InstagramPostPublishingService(
      repository,
      client,
      mediaPollingService
    )
    this.postSchedulingService = new InstagramPostSchedulingService(
      repository,
      client,
      mediaPollingService
    )
  }

  async postImage(input: PostImageInput) {
    return this.postPublishingService.postImage(input)
  }

  async postVideo(input: PostVideoInput) {
    return this.postPublishingService.postVideo(input)
  }

  async postCarousel(input: PostCarouselInput) {
    return this.postPublishingService.postCarousel(input)
  }

  async schedulePost(input: SchedulePostInput) {
    return this.postSchedulingService.schedulePost(input)
  }
}
