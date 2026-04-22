import { RedditClient } from './reddit.client.js'
import { RedditRepository } from './reddit.repository.js'
import { RedditTextPostService } from './reddit-text-post.service.js'
import { RedditLinkPostService } from './reddit-link-post.service.js'
import { RedditImagePostService } from './reddit-image-post.service.js'
import type { PostTextInput, PostLinkInput, PostImageInput } from './reddit.types.js'

export class RedditPublishingService {
  private readonly textPostService: RedditTextPostService
  private readonly linkPostService: RedditLinkPostService
  private readonly imagePostService: RedditImagePostService

  constructor(repository: RedditRepository, client: RedditClient) {
    this.textPostService = new RedditTextPostService(repository, client)
    this.linkPostService = new RedditLinkPostService(repository, client)
    this.imagePostService = new RedditImagePostService(repository, client)
  }

  postText(input: PostTextInput) {
    return this.textPostService.postText(input)
  }

  postLink(input: PostLinkInput) {
    return this.linkPostService.postLink(input)
  }

  postImage(input: PostImageInput) {
    return this.imagePostService.postImage(input)
  }
}
