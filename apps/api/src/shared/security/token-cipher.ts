import crypto from 'node:crypto'
import { env } from '../env.js'

const key = Buffer.from(env.TOKEN_ENCRYPTION_KEY, 'hex')

export function encryptToken(plainText: string) {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  const encrypted = Buffer.concat([
    cipher.update(plainText, 'utf8'),
    cipher.final(),
  ])
  const tag = cipher.getAuthTag()

  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`
}

export function decryptToken(cipherText: string) {
  const [ivHex, tagHex, encryptedHex] = cipherText.split(':')

  if (!ivHex || !tagHex || !encryptedHex) {
    throw new Error('Invalid encrypted token payload')
  }

  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    key,
    Buffer.from(ivHex, 'hex')
  )
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'))

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, 'hex')),
    decipher.final(),
  ])

  return decrypted.toString('utf8')
}
