export type PublishContext = {
  userId: string
  igUserId?: string
  mediaUrl: string
  caption: string
  mimeType: string
  platform: string
}

export interface IPublishStrategy {
  publish(context: PublishContext): Promise<string>
}
