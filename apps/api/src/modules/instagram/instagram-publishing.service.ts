import { InstagramClient } from './instagram.client.js'
import { InstagramMediaContainerService } from './instagram-media-container.service.js'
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
    const mediaContainerService = new InstagramMediaContainerService(client)

    this.postPublishingService = new InstagramPostPublishingService(
      repository,
      client,
      mediaContainerService
    )
    this.postSchedulingService = new InstagramPostSchedulingService(
      repository,
      client,
      mediaContainerService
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
