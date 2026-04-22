import { MastodonClient } from './mastodon.client.js'
import { MastodonRepository } from './mastodon.repository.js'
import { MastodonTextPostService } from './mastodon-text-post.service.js'
import { MastodonImagePostService } from './mastodon-image-post.service.js'
import type { PostTextInput, PostImageInput } from './mastodon.types.js'

export class MastodonPublishingService {
  private readonly textPostService: MastodonTextPostService
  private readonly imagePostService: MastodonImagePostService

  constructor(repository: MastodonRepository, client: MastodonClient) {
    this.textPostService = new MastodonTextPostService(repository, client)
    this.imagePostService = new MastodonImagePostService(repository, client)
  }

  postText(input: PostTextInput) {
    return this.textPostService.postText(input)
  }

  postImage(input: PostImageInput) {
    return this.imagePostService.postImage(input)
  }
}
