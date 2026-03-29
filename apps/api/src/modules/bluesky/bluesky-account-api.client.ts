import type { BskyAgent } from '@atproto/api'

export class BlueskyAccountApiClient {
  async getProfile(agent: BskyAgent, did: string) {
    const { data } = await agent.getProfile({ actor: did })
    return data
  }

  async refreshSession(refreshJwt: string, serviceUrl: string) {
    const { BskyAgent } = await import('@atproto/api')
    const agent = new BskyAgent({ service: serviceUrl })

    const { data } = await agent.api.com.atproto.server.refreshSession(undefined, {
      headers: { Authorization: `Bearer ${refreshJwt}` },
    })

    return data
  }
}
