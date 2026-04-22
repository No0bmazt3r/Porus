import { parseMastodonError } from './mastodon.error.js'
import { MastodonClient } from './mastodon.client.js'
import { MastodonRepository } from './mastodon.repository.js'
import { MastodonMediaPollingService } from './mastodon-media-polling.service.js'
import { resolveAccessContext } from './mastodon-access.js'
import type { PostImageInput } from './mastodon.types.js'

export class MastodonImagePostService {
  private readonly pollingService: MastodonMediaPollingService

  constructor(
    private readonly repository: MastodonRepository,
    private readonly client: MastodonClient
  ) {
    this.pollingService = new MastodonMediaPollingService(client)
  }

  async postImage(input: PostImageInput) {
    try {
      const { connection, accessToken } = await resolveAccessContext(
        this.repository,
        input.userId,
        input.mastodonAccountId
      )

      // Download image from URL
      const imageRes = await fetch(input.imageUrl)
      if (!imageRes.ok) {
        throw new Error(`Failed to fetch image: ${imageRes.status}`)
      }

      const arrayBuffer = await imageRes.arrayBuffer()
      const fileBuffer = Buffer.from(arrayBuffer)

      // Upload media
      const media = await this.client.uploadMedia({
        instanceUrl: connection.instanceUrl,
        accessToken,
        fileBuffer,
        mimeType: input.mimeType,
        description: input.altText || undefined,
      })

      // Poll until ready (202 = still processing)
      const mediaId = await this.pollingService.waitUntilReady(
        connection.instanceUrl,
        accessToken,
        media.id
      )

      // Post status with media
      const result = await this.client.postStatus({
        instanceUrl: connection.instanceUrl,
        accessToken,
        status: input.caption,
        mediaIds: [mediaId],
      })

      await this.repository.createPostRecord({
        connectionId: connection.id,
        caption: input.caption,
        mediaUrls: [input.imageUrl],
        mediaType: 'IMAGE',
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
