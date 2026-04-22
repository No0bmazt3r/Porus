import { randomUUID } from 'node:crypto'
import { type RedditOauthState } from './reddit.types.js'

export class RedditOauthStateService {
  encode(userId: string, redirectTo?: string): string {
    const payload: RedditOauthState = {
      userId,
      nonce: randomUUID(),
      ...(redirectTo ? { redirectTo } : {}),
    }

    return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  }

  decode(encodedState: string): RedditOauthState {
    return JSON.parse(
      Buffer.from(encodedState, 'base64url').toString('utf8')
    ) as RedditOauthState
  }
}
