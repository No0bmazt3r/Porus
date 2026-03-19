import { createId } from '@paralleldrive/cuid2'
import type { IMediaRepository, IMinioClient } from '../../interfaces/media.interfaces.js'
import { env } from '../../shared/env.js'

const PLAN_LIMITS: Record<'free' | 'pro' | 'enterprise', number> = {
  free: 500 * 1024 * 1024,
  pro: 10 * 1024 * 1024 * 1024,
  enterprise: Number.POSITIVE_INFINITY,
}

export class MediaService {
  constructor(
    private readonly minioClient: IMinioClient,
    private readonly repository: IMediaRepository
  ) {}

  async getPresignedUpload(
    userId: string,
    plan: 'free' | 'pro' | 'enterprise',
    filename: string,
    mimeType: string,
    size: number
  ) {
    await this.enforceQuota(userId, plan, size)
    this.validateMimeType(plan, mimeType)

    const ext = filename.split('.').pop() ?? 'bin'
    const key = `users/${userId}/${createId()}.${ext}`
    const presignedUrl = await this.minioClient.presignPut(key, mimeType, 300)

    const asset = await this.repository.create({
      userId,
      key,
      filename,
      mimeType,
      size,
      bucketName: env.MINIO_BUCKET,
      status: 'UPLOADING',
    })

    return {
      assetId: asset.id,
      presignedUrl,
      key,
    }
  }

  async listAssets(userId: string) {
    const assets = await this.repository.findByUserId(userId)

    return Promise.all(
      assets.map(async (asset) => {
        if (asset.status !== 'READY') {
          return {
            ...asset,
            previewUrl: null,
          }
        }

        try {
          return {
            ...asset,
            previewUrl: await this.getPresignedDownload(asset.key),
          }
        } catch {
          return {
            ...asset,
            previewUrl: null,
          }
        }
      })
    )
  }

  async confirmUpload(assetId: string, userId: string) {
    const asset = await this.repository.findById(assetId)

    if (!asset || asset.userId !== userId) {
      throw new Error('Asset not found')
    }

    const exists = await this.minioClient.objectExists(asset.key)
    if (!exists) {
      throw new Error('Object not found in storage')
    }

    return this.repository.updateStatus(asset.id, 'READY')
  }

  async deleteAsset(assetId: string, userId: string) {
    const asset = await this.repository.findById(assetId)

    if (!asset || asset.userId !== userId) {
      throw new Error('Asset not found')
    }

    await this.minioClient.deleteObject(asset.key)
    await this.repository.softDelete(asset.id)
  }

  async getPresignedDownload(key: string): Promise<string> {
    return this.minioClient.presignGet(key, env.PUBLISH_PRESIGN_TTL_SECONDS)
  }

  async getPublishableUrl(key: string): Promise<string> {
    const publicUrl = this.buildPublicObjectUrl(key)
    if (publicUrl) {
      return publicUrl
    }

    return this.getPresignedDownload(key)
  }

  async getPublishableMediaByAssetIds(userId: string, assetIds: string[]) {
    if (assetIds.length === 0) {
      throw new Error('No assets provided for publish')
    }

    const uniqueIds = Array.from(new Set(assetIds))
    const assets = await Promise.all(uniqueIds.map((assetId) => this.repository.findById(assetId)))

    if (assets.some((asset) => !asset || asset.userId !== userId)) {
      throw new Error('Asset not found')
    }

    if (assets.some((asset) => asset?.status !== 'READY')) {
      throw new Error('Asset is not ready')
    }

    return Promise.all(
      assets.map(async (asset) => ({
        url: await this.getPublishableUrl(asset!.key),
        mimeType: asset!.mimeType,
      }))
    )
  }

  private buildPublicObjectUrl(key: string): string | null {
    const base = env.MINIO_PUBLIC_BASE_URL?.trim()
    if (!base) {
      return null
    }

    const normalizedBase = base.endsWith('/') ? base.slice(0, -1) : base
    const encodedKey = key
      .split('/')
      .map((segment) => encodeURIComponent(segment))
      .join('/')

    // If the base URL is a custom domain or R2 public bucket, it usually points to the bucket root.
    // We omit the bucket name in these cases.
    const isCustomDomain = !normalizedBase.includes('localhost') && !normalizedBase.includes('127.0.0.1')
    
    if (isCustomDomain) {
      return `${normalizedBase}/${encodedKey}`
    }

    return `${normalizedBase}/${env.MINIO_BUCKET}/${encodedKey}`
  }

  private async enforceQuota(
    userId: string,
    plan: 'free' | 'pro' | 'enterprise',
    incomingSize: number
  ) {
    const used = await this.repository.sumSizeByUserId(userId)
    const limit = PLAN_LIMITS[plan]

    if (used + incomingSize > limit) {
      throw Object.assign(new Error('Storage quota exceeded'), { statusCode: 403 })
    }
  }

  private validateMimeType(plan: 'free' | 'pro' | 'enterprise', mimeType: string) {
    if (mimeType.startsWith('video/') && plan === 'free') {
      throw Object.assign(new Error('Video uploads require Pro or Enterprise'), {
        statusCode: 403,
      })
    }

    const allowed = new Set([
      'image/jpeg',
      'image/png',
      'video/mp4',
      'video/quicktime',
    ])

    if (!allowed.has(mimeType)) {
      throw Object.assign(new Error(`Unsupported file type: ${mimeType}`), {
        statusCode: 422,
      })
    }
  }
}
