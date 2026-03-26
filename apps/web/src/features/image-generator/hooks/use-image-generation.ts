/**
 * useImageGeneration
 * Single responsibility: manages the generation state machine and optimistic
 * placeholder cards. Knows nothing about React Query caches or selection state.
 */
import { useState, useCallback } from 'react'
import { toast } from 'sonner'
import { imageGeneratorApi } from '../api/image-generator.api'
import type { GeneratedImage, GenerateParams } from '../types'

type GenerationState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; results: GeneratedImage[] }
  | { status: 'error'; message: string }

interface UseImageGenerationOptions {
  onSuccess: () => void
}

export function useImageGeneration({ onSuccess }: UseImageGenerationOptions) {
  const [genState, setGenState] = useState<GenerationState>({ status: 'idle' })
  const [pendingImages, setPendingImages] = useState<GeneratedImage[]>([])

  const handleGenerate = useCallback(
    async (params: GenerateParams) => {
      if (!params.prompt.trim()) {
        toast.error('Please enter a prompt')
        return
      }

      // Optimistic placeholder cards — shown immediately while AI generates
      const now = Date.now()
      const placeholders: GeneratedImage[] = Array.from(
        { length: params.count },
        (_, i) => ({
          id: `pending-${now}-${i}`,
          storageKey: '',
          prompt: params.prompt,
          provider: params.provider,
          model: params.model,
          style: params.style,
          ratio: params.ratio,
          quality: params.quality,
          width: 1024,
          height: 1024,
          storageUrl: '',
          creditsUsed: 0,
          isFavorited: false,
          status: 'generating' as const,
          createdAt: new Date().toISOString(),
        })
      )

      setPendingImages(placeholders)
      setGenState({ status: 'loading' })

      try {
        const results = await imageGeneratorApi.generate(params)

        setPendingImages([])
        setGenState({ status: 'success', results })
        toast.success(
          `${results.length} image${results.length > 1 ? 's' : ''} generated!`
        )
        onSuccess()
      } catch (err) {
        const message =
          (err as { response?: { data?: { error?: string } } }).response?.data?.error ??
          (err as Error).message ??
          'Generation failed'

        setPendingImages([])
        setGenState({ status: 'error', message })
        toast.error(message)
      }
    },
    [onSuccess]
  )

  return {
    genState,
    isGenerating: genState.status === 'loading',
    pendingImages,
    handleGenerate,
  }
}
