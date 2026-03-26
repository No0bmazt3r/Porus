import { MinioClient } from '../modules/media/minio.client.js'

// Both MinIO (dev) and Cloudflare R2 (prod) are S3-compatible.
// Switch between them by setting env vars — no code changes needed:
//   Dev:  MINIO_ENDPOINT=localhost, MINIO_USE_SSL=false
//   Prod: MINIO_ENDPOINT=<accountid>.r2.cloudflarestorage.com, MINIO_USE_SSL=true

const client = new MinioClient()

export const storageClient = {
  putObject(key: string, buffer: Buffer, mimeType: string): Promise<void> {
    return client.putObjectBuffer(key, buffer, mimeType)
  },

  presignGet(key: string, ttlSeconds: number): Promise<string> {
    return client.presignGet(key, ttlSeconds)
  },

  deleteObject(key: string): Promise<void> {
    return client.deleteObject(key)
  },

  statObject(key: string): Promise<{ size: number }> {
    return client.statObject(key)
  },
}
