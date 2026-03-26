import path from 'node:path'
import type {
  CaptionSuggestion,
  ICaptionModelClient,
} from '../../interfaces/caption.interfaces.js'
import type { IMediaRepository, IMinioClient } from '../../interfaces/media.interfaces.js'
import { env } from '../../shared/env.js'
import type { GenerateCaptionRequest } from './caption.types.js'

const MAX_CAPTION_MEDIA_BYTES = 100 * 1024 * 1024

const mimeTypeByExtension: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  avi: 'video/x-msvideo',
  mkv: 'video/x-matroska',
  webm: 'video/webm',
  flv: 'video/x-flv',
  mpeg: 'video/mpeg',
}

const supportedMimeTypes = new Set(Object.values(mimeTypeByExtension))

export class CaptionService {
  constructor(
    private readonly mediaRepository: IMediaRepository,
    private readonly minioClient: IMinioClient,
    private readonly modelClient: ICaptionModelClient,
    private readonly configuredBucket: string
  ) {}

  async generateSuggestions(
    userId: string,
    request: GenerateCaptionRequest
  ): Promise<CaptionSuggestion[]> {
    const media = await this.resolveMedia(userId, request)

    if (!supportedMimeTypes.has(media.mimeType)) {
      throw Object.assign(new Error(`Unsupported media type: ${media.mimeType}`), {
        statusCode: 422,
      })
    }

    const data = await this.minioClient.getObjectBuffer(media.key)
    if (data.length === 0) {
      throw Object.assign(new Error('Storage object is empty'), { statusCode: 422 })
    }

    if (data.length > MAX_CAPTION_MEDIA_BYTES) {
      throw Object.assign(
        new Error(
          `Media file is too large for caption generation (max ${MAX_CAPTION_MEDIA_BYTES / (1024 * 1024)}MB)`
        ),
        { statusCode: 413 }
      )
    }

    return this.modelClient.generateCaptions({
      data,
      mimeType: media.mimeType,
      displayName: media.filename,
    })
  }

  private async resolveMedia(userId: string, request: GenerateCaptionRequest) {
    if (request.bucketName && request.bucketName !== this.configuredBucket) {
      throw Object.assign(new Error(`Unsupported bucket: ${request.bucketName}`), {
        statusCode: 400,
      })
    }

    if (request.assetId) {
      const asset = await this.mediaRepository.findById(request.assetId)

      if (!asset || asset.userId !== userId) {
        throw Object.assign(new Error('Asset not found'), { statusCode: 404 })
      }

      return {
        key: asset.key,
        mimeType: asset.mimeType,
        filename: asset.filename,
      }
    }

    const objectKey = request.objectKey as string
    const allowedPrefixes = [`users/${userId}/`, `images/${userId}/`]

    if (!allowedPrefixes.some((prefix) => objectKey.startsWith(prefix))) {
      throw Object.assign(new Error('You can only generate captions for your own media objects'), {
        statusCode: 403,
      })
    }

    const filename = request.filename ?? path.basename(objectKey)
    const mimeType = request.mimeType ?? detectMimeType(filename)

    return {
      key: objectKey,
      mimeType,
      filename,
    }
  }
}

function detectMimeType(filename: string): string {
  const extension = path.extname(filename).replace('.', '').toLowerCase()
  return mimeTypeByExtension[extension] ?? 'application/octet-stream'
}

export function createCaptionService(deps: {
  mediaRepository: IMediaRepository
  minioClient: IMinioClient
  modelClient: ICaptionModelClient
}) {
  return new CaptionService(deps.mediaRepository, deps.minioClient, deps.modelClient, env.MINIO_BUCKET)
}
