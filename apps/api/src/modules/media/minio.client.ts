import { Client } from 'minio'
import { env } from '../../shared/env.js'
import type { IMinioClient } from '../../interfaces/media.interfaces.js'

export class MinioClient implements IMinioClient {
  private readonly client: Client

  private async ensureBucketExists(): Promise<void> {
    const exists = await this.client.bucketExists(env.MINIO_BUCKET)
    if (!exists) {
      await this.client.makeBucket(env.MINIO_BUCKET)
    }
  }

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
    try {
      return await this.client.presignedPutObject(env.MINIO_BUCKET, key, ttlSeconds)
    } catch (error) {
      const code = (error as { code?: string }).code
      if (code === 'NoSuchBucket') {
        await this.ensureBucketExists()
        return this.client.presignedPutObject(env.MINIO_BUCKET, key, ttlSeconds)
      }

      throw error
    }
  }

  async presignGet(key: string, ttlSeconds: number): Promise<string> {
    try {
      return await this.client.presignedGetObject(env.MINIO_BUCKET, key, ttlSeconds)
    } catch (error) {
      const code = (error as { code?: string }).code
      if (code === 'NoSuchBucket') {
        await this.ensureBucketExists()
        return this.client.presignedGetObject(env.MINIO_BUCKET, key, ttlSeconds)
      }

      throw error
    }
  }

  async putObjectBuffer(key: string, buffer: Buffer, mimeType: string): Promise<void> {
    try {
      await this.client.putObject(env.MINIO_BUCKET, key, buffer, buffer.length, {
        'Content-Type': mimeType,
      })
    } catch (error) {
      const code = (error as { code?: string }).code
      if (code === 'NoSuchBucket') {
        await this.ensureBucketExists()
        await this.client.putObject(env.MINIO_BUCKET, key, buffer, buffer.length, {
          'Content-Type': mimeType,
        })
        return
      }
      throw error
    }
  }

  async getObjectBuffer(key: string): Promise<Buffer> {
    const stream = await this.client.getObject(env.MINIO_BUCKET, key)
    const chunks: Buffer[] = []

    for await (const chunk of stream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
    }

    return Buffer.concat(chunks)
  }

  async deleteObject(key: string): Promise<void> {
    try {
      await this.client.removeObject(env.MINIO_BUCKET, key)
    } catch (error) {
      const code = (error as { code?: string }).code
      if (code === 'NoSuchKey' || code === 'NoSuchBucket') {
        return
      }

      throw error
    }
  }

  async objectExists(key: string): Promise<boolean> {
    try {
      await this.client.statObject(env.MINIO_BUCKET, key)
      return true
    } catch {
      return false
    }
  }

  async statObject(key: string): Promise<{ size: number }> {
    const stat = await this.client.statObject(env.MINIO_BUCKET, key)
    return { size: stat.size }
  }
}
