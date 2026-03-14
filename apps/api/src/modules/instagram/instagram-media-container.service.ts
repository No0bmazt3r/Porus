import { InstagramClient } from './instagram.client.js'

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export class InstagramMediaContainerService {
  constructor(private readonly client: InstagramClient) {}

  async waitForContainer(
    containerId: string,
    accessToken: string,
    maxAttempts = 30,
    intervalMs = 5000
  ) {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const status = await this.client.getContainerStatus(containerId, accessToken)

      if (status.status_code === 'FINISHED') return
      if (status.status_code === 'ERROR' || status.status_code === 'EXPIRED') {
        throw new Error(`Instagram media container failed: ${containerId}`)
      }

      await sleep(intervalMs)
    }

    throw new Error(`Instagram media container timeout: ${containerId}`)
  }
}