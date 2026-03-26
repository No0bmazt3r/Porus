import type { MediaAsset, MediaStatus } from '@prisma/client'

export type CreateMediaAssetDto = {
  userId: string
  key: string
  filename: string
  mimeType: string
  size: number
  bucketName: string
  status: MediaStatus
}

export type MediaMetadata = {
  width?: number
  height?: number
  durationSec?: number
}

export interface IMinioClient {
  presignPut(key: string, mimeType: string, ttlSeconds: number): Promise<string>
  presignGet(key: string, ttlSeconds: number): Promise<string>
  getObjectBuffer(key: string): Promise<Buffer>
  putObjectBuffer(key: string, buffer: Buffer, mimeType: string): Promise<void>
  deleteObject(key: string): Promise<void>
  objectExists(key: string): Promise<boolean>
  statObject(key: string): Promise<{ size: number }>
}

export interface IMediaRepository {
  create(data: CreateMediaAssetDto): Promise<MediaAsset>
  findById(id: string): Promise<MediaAsset | null>
  findByUserId(userId: string): Promise<MediaAsset[]>
  updateStatus(id: string, status: MediaStatus): Promise<MediaAsset>
  updateMetadata(id: string, meta: MediaMetadata): Promise<MediaAsset>
  sumSizeByUserId(userId: string): Promise<number>
  softDelete(id: string): Promise<void>
}
