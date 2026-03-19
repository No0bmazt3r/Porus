import { z } from 'zod'

export const generateCaptionRequestSchema = z
  .object({
    assetId: z.string().cuid().optional(),
    objectKey: z.string().min(1).optional(),
    bucketName: z.string().min(1).optional(),
    mimeType: z.string().min(1).optional(),
    filename: z.string().min(1).optional(),
  })
  .refine((value) => Boolean(value.assetId || value.objectKey), {
    message: 'Either assetId or objectKey is required',
    path: ['assetId'],
  })

export const captionSuggestionSchema = z.object({
  style: z.string().min(1),
  caption: z.string().min(1),
})

export const generateCaptionResponseSchema = z.object({
  suggestions: z.array(captionSuggestionSchema).min(1),
})

export type GenerateCaptionRequest = z.infer<typeof generateCaptionRequestSchema>
