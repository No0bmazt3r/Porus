import { randomUUID } from 'node:crypto'
import { type MastodonOauthState } from './mastodon.types.js'

export class MastodonOauthStateService {
  encode(userId: string, instanceUrl: string, redirectTo?: string): string {
    const payload: MastodonOauthState = {
      userId,
      instanceUrl,
      nonce: randomUUID(),
      ...(redirectTo ? { redirectTo } : {}),
    }

    return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  }

  decode(encodedState: string): MastodonOauthState {
    return JSON.parse(
      Buffer.from(encodedState, 'base64url').toString('utf8')
    ) as MastodonOauthState
  }
}
