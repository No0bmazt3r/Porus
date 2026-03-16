import { Client } from 'minio'
import { env } from '../../shared/env.js'
import type { IMinioClient } from '../../interfaces/media.interfaces.js'

export class MinioClient implements IMinioClient {
  private readonly client: Client

  constructor() {
    this.client = new Client({
      endPoint: env.MINIO_ENDPOINT,
      port: env.MINIO_PORT,
      useSSL: env.MINIO_USE_SSL,
      accessKey: env.MINIO_ACCESS_KEY,
      secretKey: env.MINIO_SECRET_KEY,
    })
  }

  async presignPut(key: string, _mimeType: string, ttlSeconds: number): Promise<string> {
    return this.client.presignedPutObject(env.MINIO_BUCKET, key, ttlSeconds)
  }

  async presignGet(key: string, ttlSeconds: number): Promise<string> {
    return this.client.presignedGetObject(env.MINIO_BUCKET, key, ttlSeconds)
  }

  async deleteObject(key: string): Promise<void> {
    await this.client.removeObject(env.MINIO_BUCKET, key)
  }

  async objectExists(key: string): Promise<boolean> {
    try {
      await this.client.statObject(env.MINIO_BUCKET, key)
      return true
    } catch {
      return false
    }
  }
}
