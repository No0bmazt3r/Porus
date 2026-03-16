import { Client } from 'minio'
import { env } from '../src/shared/env.js'

const client = new Client({
  endPoint: env.MINIO_ENDPOINT,
  port: env.MINIO_PORT,
  useSSL: env.MINIO_USE_SSL,
  accessKey: env.MINIO_ACCESS_KEY,
  secretKey: env.MINIO_SECRET_KEY,
})

async function bootstrap() {
  const exists = await client.bucketExists(env.MINIO_BUCKET)

  if (!exists) {
    await client.makeBucket(env.MINIO_BUCKET)
    console.log(`Bucket created: ${env.MINIO_BUCKET}`)
    return
  }

  console.log(`Bucket already exists: ${env.MINIO_BUCKET}`)
}

bootstrap().catch((error) => {
  console.error('MinIO bootstrap failed', error)
  process.exitCode = 1
})
