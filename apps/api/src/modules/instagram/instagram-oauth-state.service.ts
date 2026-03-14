import { randomUUID } from 'node:crypto'
import { type OauthState } from './instagram.types.js'

export class InstagramOauthStateService {
  encode(userId: string, redirectTo?: string) {
    const statePayload: OauthState = {
      userId,
      nonce: randomUUID(),
      ...(redirectTo ? { redirectTo } : {}),
    }

    return Buffer.from(JSON.stringify(statePayload), 'utf8').toString('base64url')
  }

  decode(encodedState: string) {
    return JSON.parse(
      Buffer.from(encodedState, 'base64url').toString('utf8')
    ) as OauthState
  }
}