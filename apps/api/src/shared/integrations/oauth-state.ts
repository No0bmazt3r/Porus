import { randomUUID } from 'node:crypto'

export type OauthStateBase = {
  userId: string
  nonce: string
  redirectTo?: string
}

export function encodeOauthState<T extends Record<string, unknown>>(
  payload: Omit<T, 'nonce'> & { nonce?: string }
): string {
  const withNonce = { ...payload, nonce: payload.nonce ?? randomUUID() }
  return Buffer.from(JSON.stringify(withNonce), 'utf8').toString('base64url')
}

export function decodeOauthState<T>(encoded: string): T {
  return JSON.parse(
    Buffer.from(encoded, 'base64url').toString('utf8')
  ) as T
}
