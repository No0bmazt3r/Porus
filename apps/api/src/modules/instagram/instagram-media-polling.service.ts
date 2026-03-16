import { InstagramClient } from './instagram.client.js'

export type InstagramMediaPollingOptions = {
  maxAttempts: number
  initialDelayMs: number
  backoffMultiplier: number
  maxDelayMs: number
}

const defaultMediaPollingOptions: InstagramMediaPollingOptions = {
  maxAttempts: 15,
  initialDelayMs: 2000,
  backoffMultiplier: 1.5,
  maxDelayMs: 30000,
}

export const imageMediaPollingOptions: InstagramMediaPollingOptions = {
  ...defaultMediaPollingOptions,
  maxAttempts: 10,
  initialDelayMs: 3000,
  maxDelayMs: 15000,
}

export const carouselMediaPollingOptions: InstagramMediaPollingOptions = {
  ...defaultMediaPollingOptions,
  maxAttempts: 20,
  initialDelayMs: 4000,
  maxDelayMs: 20000,
}

export const longRunningMediaPollingOptions: InstagramMediaPollingOptions = {
  ...defaultMediaPollingOptions,
  maxAttempts: 30,
  initialDelayMs: 5000,
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export class InstagramMediaPollingService {
  constructor(private readonly client: InstagramClient) {}

  async waitForContainer(
    containerId: string,
    accessToken: string,
    options: InstagramMediaPollingOptions = defaultMediaPollingOptions
  ) {
    let delayMs = options.initialDelayMs

    for (let attempt = 1; attempt <= options.maxAttempts; attempt++) {
      const status = await this.client.getContainerStatus(containerId, accessToken)

      if (status.status_code === 'FINISHED') {
        return
      }

      if (status.status_code === 'ERROR' || status.status_code === 'EXPIRED') {
        throw new Error(
          `Instagram media container failed: ${containerId} (${status.status_code})`
        )
      }

      if (attempt === options.maxAttempts) {
        throw new Error(
          `Instagram media container timeout: ${containerId} after ${attempt} attempts`
        )
      }

      await sleep(delayMs)
      delayMs = Math.min(
        Math.round(delayMs * options.backoffMultiplier),
        options.maxDelayMs
      )
    }
  }
}