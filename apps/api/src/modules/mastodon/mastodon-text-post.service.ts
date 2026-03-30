import { parseMastodonError } from './mastodon.error.js'
import { MastodonClient } from './mastodon.client.js'
import { MastodonRepository } from './mastodon.repository.js'
import { resolveAccessContext } from './mastodon-access.js'
import type { PostTextInput } from './mastodon.types.js'

export class MastodonTextPostService {
  constructor(
    private readonly repository: MastodonRepository,
    private readonly client: MastodonClient
  ) {}

  async postText(input: PostTextInput) {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        input.userId,
        input.mastodonAccountId
      )

      const result = await this.client.postStatus({
        instanceUrl: connection.instanceUrl,
        accessToken,
        status: input.text,
      })

      await this.repository.createPostRecord({
        connectionId: connection.id,
        caption: input.text,
        mediaUrls: [],
        mediaType: 'TEXT',
        status: 'POSTED',
        mastodonStatusId: result.id,
        mastodonUrl: result.url,
        postedAt: new Date(),
      })

      return { statusId: result.id, url: result.url }
    } catch (error) {
      throw new Error(parseMastodonError(error))
    }
  }
}
