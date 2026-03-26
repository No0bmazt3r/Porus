import { env } from '../../shared/env.js'
import type { GenerateTextToImageDto } from './image-generator.types.js'
import { RATIO_DIMENSIONS } from './image-generator.types.js'

export class ImageGenApiError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message)
    this.name = 'ImageGenApiError'
  }
}

function hfHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (env.HF_API_TOKEN) headers['Authorization'] = `Bearer ${env.HF_API_TOKEN}`
  return headers
}

export const imageGenClient = {
  async checkHealth(): Promise<boolean> {
    try {
      const res = await fetch(
        `${env.IMAGE_GEN_BASE_URL}/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0/status`,
        {
          method: 'GET',
          headers: hfHeaders(),
          signal: AbortSignal.timeout(5000),
        },
      )
      // 503 = model is loading (still healthy), 200 = ready
      return res.ok || res.status === 503
    } catch {
      return false
    }
  },

  async generateFromText(dto: GenerateTextToImageDto): Promise<{ buffer: Buffer; mimeType: string }> {
    const dims = RATIO_DIMENSIONS[dto.ratio] ?? { width: 1024, height: 1024 }

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), env.IMAGE_GEN_TIMEOUT_MS)

    try {
      const res = await fetch(`${env.IMAGE_GEN_BASE_URL}/hf-inference/models/${dto.model}`, {
        method: 'POST',
        headers: hfHeaders(),
        body: JSON.stringify({
          inputs: dto.prompt,
          parameters: { width: dims.width, height: dims.height },
        }),
        signal: controller.signal,
      })

      if (!res.ok) {
        const text = await res.text().catch(() => `HTTP ${res.status}`)
        throw new ImageGenApiError(res.status, text)
      }

      const contentType = res.headers.get('content-type') ?? ''
      if (!contentType.startsWith('image/')) {
        // Non-image response despite 200 OK (e.g. model loading JSON)
        const body = await res.text().catch(() => '(unreadable body)')
        throw new ImageGenApiError(
          200,
          `HuggingFace returned non-image content-type "${contentType}": ${body.slice(0, 300)}`
        )
      }

      const mimeType = contentType.split(';')[0].trim() // strip charset if present
      const arrayBuffer = await res.arrayBuffer()
      return { buffer: Buffer.from(arrayBuffer), mimeType }
    } catch (err) {
      if (err instanceof ImageGenApiError) throw err
      if ((err as Error).name === 'AbortError') {
        throw new ImageGenApiError(408, 'Image generation timed out')
      }
      throw new ImageGenApiError(0, (err as Error).message ?? 'Network error reaching HuggingFace')
    } finally {
      clearTimeout(timer)
    }
  },

  async getFeatures(): Promise<{
    providers: {
      huggingface: { textToImage: string[]; imageToImage: string[] }
    }
  }> {
    // HF Inference API doesn't have a features endpoint — return a curated list
    return {
      providers: {
        huggingface: {
          textToImage: [
            'stabilityai/stable-diffusion-xl-base-1.0',
            'black-forest-labs/FLUX.1-schnell',
            'black-forest-labs/FLUX.1-dev',
            'runwayml/stable-diffusion-v1-5',
          ],
          imageToImage: [],
        },
      },
    }
  },
}
