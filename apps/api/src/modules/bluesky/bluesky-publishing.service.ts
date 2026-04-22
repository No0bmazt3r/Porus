import { BlueskyClient } from './bluesky.client.js'
import { BlueskyRepository } from './bluesky.repository.js'
import { BlueskyTextPostService } from './bluesky-text-post.service.js'
import { BlueskyImagePostService } from './bluesky-image-post.service.js'
import type { PostTextInput, PostImageInput } from './bluesky.types.js'

export class BlueskyPublishingService {
  private readonly textPostService: BlueskyTextPostService
  private readonly imagePostService: BlueskyImagePostService

  constructor(repository: BlueskyRepository, client: BlueskyClient) {
    this.textPostService = new BlueskyTextPostService(repository, client)
    this.imagePostService = new BlueskyImagePostService(repository, client)
  }

  postText(input: PostTextInput) {
    return this.textPostService.postText(input)
  }

  postImage(input: PostImageInput) {
    return this.imagePostService.postImage(input)
  }
}
