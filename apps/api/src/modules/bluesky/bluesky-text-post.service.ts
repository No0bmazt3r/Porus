import { parseBlueskyError } from './bluesky.error.js'
import { BlueskyClient } from './bluesky.client.js'
import { BlueskyRepository } from './bluesky.repository.js'
import { resolveAccessContext } from './bluesky-access.js'
import type { PostTextInput } from './bluesky.types.js'

export class BlueskyTextPostService {
  constructor(
    private readonly repository: BlueskyRepository,
    private readonly client: BlueskyClient
  ) {}

  async postText(input: PostTextInput) {
    try {
      const { connection, agent } = await resolveAccessContext(
        this.repository,
        input.userId,
        input.bskyDid
      )

      const result = await this.client.postText(agent, input.text)

      await this.repository.createPostRecord({
        connectionId: connection.id,
        caption: input.text,
        mediaUrls: [],
        mediaType: 'TEXT',
        status: 'POSTED',
        bskyUri: result.uri,
        bskyCid: result.cid,
        postedAt: new Date(),
      })

      return { uri: result.uri, cid: result.cid }
    } catch (error) {
      throw new Error(parseBlueskyError(error))
    }
  }
}
