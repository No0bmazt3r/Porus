import { useMutation, type QueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  confirmMediaUpload,
  createLibraryItem,
  deleteMediaAsset,
  generateCaptionSuggestions,
  requestMediaPresign,
  uploadFileToPresignedUrl,
  type CaptionSuggestion,
} from '../api/content-library.api'
import { type PlatformName } from '../types'
import { signatureFromFile, slugifyTitle, toApiPlatform } from './content-library.helpers'

type UploadWorkflowDeps = {
  userId: string
  plan: 'free' | 'pro' | 'enterprise'
  queryClient: QueryClient
}

export function useContentLibraryUploadWorkflow({
  userId,
  plan,
  queryClient,
}: UploadWorkflowDeps) {
  const [pendingFiles, setPendingFiles] = useState<File[]>([])
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [stagedAssetIdsBySignature, setStagedAssetIdsBySignature] = useState<
    Record<string, string>
  >({})

  const uploadMutation = useMutation({
    mutationFn: async (payload: {
      files: File[]
      title: string
      caption: string
      platforms: PlatformName[]
    }) => {
      const uploadedAssetIds: string[] = []

      for (const [index, file] of payload.files.entries()) {
        const assetId = await resolveAssetIdForUpload(file, index, payload)
        uploadedAssetIds.push(assetId)
      }

      await createLibraryItem(userId, plan, {
        assetIds: uploadedAssetIds,
        title: payload.title,
        caption: payload.caption,
        hashtags: [],
        platforms: payload.platforms.map(toApiPlatform),
      })
    },
    onSuccess: async () => {
      setPendingFiles([])
      setIsUploadDialogOpen(false)
      setStagedAssetIdsBySignature({})

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['content-library', 'media', userId, plan] }),
        queryClient.invalidateQueries({ queryKey: ['content-library', 'items', userId, plan] }),
      ])

      await Promise.all([
        queryClient.refetchQueries({
          queryKey: ['content-library', 'media', userId, plan],
          exact: true,
        }),
        queryClient.refetchQueries({
          queryKey: ['content-library', 'items', userId, plan],
          exact: true,
        }),
      ])

      toast.success('Upload completed and library updated.')
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : 'Upload failed')
    },
  })

  const captionMutation = useMutation({
    mutationFn: async (file: File): Promise<CaptionSuggestion[]> => {
      const stagedAssetId = await stageAssetForCaption(file)
      const response = await generateCaptionSuggestions(userId, plan, {
        assetId: stagedAssetId,
      })
      return response.suggestions
    },
  })

  const prepareUpload = (files: File[]) => {
    if (files.length === 0) return
    setPendingFiles(files)
    setStagedAssetIdsBySignature({})
    setIsUploadDialogOpen(true)
  }

  const handleUploadDialogOpenChange = (open: boolean) => {
    setIsUploadDialogOpen(open)

    if (open || uploadMutation.isPending || captionMutation.isPending) {
      return
    }

    const stagedAssetIds = Object.values(stagedAssetIdsBySignature)
    setPendingFiles([])
    setStagedAssetIdsBySignature({})

    if (stagedAssetIds.length > 0) {
      void Promise.allSettled(
        stagedAssetIds.map((assetId) => deleteMediaAsset(userId, plan, assetId))
      )
    }
  }

  const submitUploadWithMetadata = async (payload: {
    title: string
    caption: string
    platforms: PlatformName[]
  }) => {
    await uploadMutation.mutateAsync({
      files: pendingFiles,
      title: payload.title,
      caption: payload.caption,
      platforms: payload.platforms,
    })
  }

  const generateCaptionForPendingFile = async (file: File) => {
    try {
      const suggestions = await captionMutation.mutateAsync(file)
      if (suggestions.length > 0) {
        toast.success('AI captions generated. Pick one below.')
      }
      return suggestions
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to generate captions')
      return []
    }
  }

  async function resolveAssetIdForUpload(
    file: File,
    index: number,
    payload: {
      files: File[]
      title: string
      caption: string
      platforms: PlatformName[]
    }
  ): Promise<string> {
    const fileSignature = signatureFromFile(file)
    const stagedAssetId = stagedAssetIdsBySignature[fileSignature]

    if (stagedAssetId) {
      return stagedAssetId
    }

    const ext = file.name.split('.').pop() ?? 'bin'
    const titleSlug = slugifyTitle(payload.title) || `upload-${Date.now()}`
    const indexedFilename =
      payload.files.length > 1 ? `${titleSlug}-${index + 1}.${ext}` : `${titleSlug}.${ext}`

    const presign = await requestMediaPresign(userId, plan, {
      filename: indexedFilename,
      mimeType: file.type,
      size: file.size,
    })

    await uploadFileToPresignedUrl(presign.presignedUrl, file, file.type)
    await confirmMediaUpload(userId, plan, presign.assetId)

    return presign.assetId
  }

  async function stageAssetForCaption(file: File): Promise<string> {
    const fileSignature = signatureFromFile(file)
    const stagedAssetId = stagedAssetIdsBySignature[fileSignature]

    if (stagedAssetId) {
      return stagedAssetId
    }

    const presign = await requestMediaPresign(userId, plan, {
      filename: file.name,
      mimeType: file.type,
      size: file.size,
    })

    await uploadFileToPresignedUrl(presign.presignedUrl, file, file.type)
    await confirmMediaUpload(userId, plan, presign.assetId)

    setStagedAssetIdsBySignature((prev) => ({
      ...prev,
      [fileSignature]: presign.assetId,
    }))

    return presign.assetId
  }

  return {
    pendingFiles,
    isUploadDialogOpen,
    prepareUpload,
    handleUploadDialogOpenChange,
    submitUploadWithMetadata,
    generateCaptionForPendingFile,
    isUploading: uploadMutation.isPending,
    isGeneratingCaption: captionMutation.isPending,
  }
}
