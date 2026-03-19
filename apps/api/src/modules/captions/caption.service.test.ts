import { describe, expect, it, vi } from 'vitest'
import type { MediaAsset, MediaStatus } from '@prisma/client'
import type { IMediaRepository, IMinioClient } from '../../interfaces/media.interfaces.js'
import type { ICaptionModelClient } from '../../interfaces/caption.interfaces.js'
import { CaptionService } from './caption.service.js'

function createMediaAsset(overrides: Partial<MediaAsset> = {}): MediaAsset {
  return {
    id: 'asset1',
    userId: 'ACC001',
    key: 'users/ACC001/media.jpg',
    filename: 'media.jpg',
    mimeType: 'image/jpeg',
    size: 1024,
    width: null,
    height: null,
    durationSec: null,
    bucketName: 'porus-media',
    status: 'READY' as MediaStatus,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  }
}

function createMediaRepository(asset: MediaAsset): IMediaRepository {
  return {
    create: vi.fn(),
    findById: vi.fn(async (id: string) => (id === asset.id ? asset : null)),
    findByUserId: vi.fn(),
    updateStatus: vi.fn(),
    updateMetadata: vi.fn(),
    sumSizeByUserId: vi.fn(),
    softDelete: vi.fn(),
  }
}

describe('CaptionService', () => {
  it('generates captions from assetId for the authenticated owner', async () => {
    const asset = createMediaAsset()
    const mediaRepository = createMediaRepository(asset)
    const minioClient: IMinioClient = {
      presignPut: vi.fn(),
      presignGet: vi.fn(),
      getObjectBuffer: vi.fn(async () => Buffer.from('img-bytes')),
      deleteObject: vi.fn(),
      objectExists: vi.fn(),
    }
    const modelClient: ICaptionModelClient = {
      generateCaptions: vi.fn(async () => [
        { style: 'short', caption: 'One' },
        { style: 'descriptive', caption: 'Two' },
        { style: 'hashtags', caption: 'Three' },
      ]),
    }

    const service = new CaptionService(mediaRepository, minioClient, modelClient, 'porus-media')

    const result = await service.generateSuggestions('ACC001', { assetId: 'asset1' })

    expect(result).toHaveLength(3)
    expect(modelClient.generateCaptions).toHaveBeenCalledOnce()
  })

  it('rejects object keys outside the authenticated user namespace', async () => {
    const mediaRepository = createMediaRepository(createMediaAsset())
    const minioClient: IMinioClient = {
      presignPut: vi.fn(),
      presignGet: vi.fn(),
      getObjectBuffer: vi.fn(),
      deleteObject: vi.fn(),
      objectExists: vi.fn(),
    }
    const modelClient: ICaptionModelClient = {
      generateCaptions: vi.fn(),
    }

    const service = new CaptionService(mediaRepository, minioClient, modelClient, 'porus-media')

    await expect(
      service.generateSuggestions('ACC001', {
        objectKey: 'users/ACC999/file.jpg',
      })
    ).rejects.toMatchObject({ statusCode: 403 })
  })
})
