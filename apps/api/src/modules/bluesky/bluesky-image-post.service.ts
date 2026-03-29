import { parseBlueskyError } from './bluesky.error.js'
import { BlueskyClient } from './bluesky.client.js'
import { BlueskyRepository } from './bluesky.repository.js'
import { resolveAccessContext } from './bluesky-access.js'
import type { PostImageInput } from './bluesky.types.js'

export class BlueskyImagePostService {
  constructor(
    private readonly repository: BlueskyRepository,
    private readonly client: BlueskyClient
  ) {}

  async postImage(input: PostImageInput) {
    try {
      const { connection, agent } = await resolveAccessContext(
        this.repository,
        input.userId,
        input.bskyDid
      )

      // Download image from URL
      const response = await fetch(input.imageUrl)
      if (!response.ok) throw new Error(`Failed to fetch image: ${response.statusText}`)

      const arrayBuffer = await response.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)

      // Upload blob to Bluesky
      const blobRef = await this.client.uploadBlob(agent, buffer, input.mimeType)

      const result = await this.client.postImage(agent, input.caption, [
        { blob: blobRef, alt: input.altText },
      ])

      await this.repository.createPostRecord({
        connectionId: connection.id,
        caption: input.caption,
        mediaUrls: [input.imageUrl],
        mediaType: 'IMAGE',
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
