import type { IPublishStrategy } from '../../interfaces/publish.interfaces.js'

export class PublishStrategyRegistry {
  private readonly strategies = new Map<string, IPublishStrategy>()

  register(platform: string, strategy: IPublishStrategy): void {
    this.strategies.set(platform, strategy)
  }

  get(platform: string): IPublishStrategy {
    const strategy = this.strategies.get(platform)

    if (!strategy) {
      throw new Error(`No publish strategy registered for platform: ${platform}`)
    }

    return strategy
  }
}
