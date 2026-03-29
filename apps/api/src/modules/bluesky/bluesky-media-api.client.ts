import type { BskyAgent, BlobRef } from '@atproto/api'

export class BlueskyMediaApiClient {
  async uploadBlob(agent: BskyAgent, buffer: Buffer, mimeType: string) {
    const { data } = await agent.uploadBlob(buffer, { encoding: mimeType })
    return data.blob
  }

  async postText(agent: BskyAgent, text: string) {
    return agent.post({ text, createdAt: new Date().toISOString() })
  }

  async postImage(
    agent: BskyAgent,
    text: string,
    images: Array<{ blob: BlobRef; alt: string }>
  ) {
    const embed = {
      $type: 'app.bsky.embed.images',
      images: images.map((img) => ({ image: img.blob, alt: img.alt })),
    }

    return agent.post({ text, embed, createdAt: new Date().toISOString() })
  }
}
