import { BskyAgent } from '@atproto/api'
import { BSKY_SERVICE_URL } from './bluesky-api.constants.js'

export class BlueskyAuthApiClient {
  async login(identifier: string, password: string) {
    const agent = new BskyAgent({ service: BSKY_SERVICE_URL })
    await agent.login({ identifier, password })

    if (!agent.session) {
      throw new Error('Login succeeded but no session was created')
    }

    return agent.session
  }
}
