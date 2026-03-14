import { InstagramCarouselPostService } from './instagram-carousel-post.service.js'
import { InstagramClient } from './instagram.client.js'
import { InstagramImagePostService } from './instagram-image-post.service.js'
import { InstagramMediaContainerService } from './instagram-media-container.service.js'
import { InstagramVideoPostService } from './instagram-video-post.service.js'
import { InstagramRepository } from './instagram.repository.js'
import {
  type PostCarouselInput,
  type PostImageInput,
  type PostVideoInput,
} from './instagram.types.js'

export class InstagramPostPublishingService {
  private readonly imagePostService: InstagramImagePostService
  private readonly videoPostService: InstagramVideoPostService
  private readonly carouselPostService: InstagramCarouselPostService

  constructor(
    repository: InstagramRepository,
    client: InstagramClient,
    mediaContainerService: InstagramMediaContainerService
  ) {
    this.imagePostService = new InstagramImagePostService(repository, client, mediaContainerService)
    this.videoPostService = new InstagramVideoPostService(repository, client, mediaContainerService)
    this.carouselPostService = new InstagramCarouselPostService(repository, client, mediaContainerService)
  }

  async postImage(input: PostImageInput) {
    return this.imagePostService.postImage(input)
  }

  async postVideo(input: PostVideoInput) {
    return this.videoPostService.postVideo(input)
  }

  async postCarousel(input: PostCarouselInput) {
    return this.carouselPostService.postCarousel(input)
  }
}