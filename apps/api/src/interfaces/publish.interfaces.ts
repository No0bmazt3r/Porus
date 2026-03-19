export type PublishContext = {
  userId: string
  igUserId?: string
  mediaUrl: string
  mediaUrls?: string[]
  caption: string
  mimeType: string
  mimeTypes?: string[]
  platform: string
}

export interface IPublishStrategy {
  publish(context: PublishContext): Promise<string>
}
