import { useMemo, useState } from 'react'
import { type CaptionSuggestion } from '../api/content-library.api'
import { type PlatformName } from '../types'

type UseUploadMetadataFormParams = {
  defaultTitle: string
  defaultCaption: string
  platformOptions: PlatformName[]
  captionSourceFile: File | null
  onConfirm: (payload: {
    title: string
    caption: string
    platforms: PlatformName[]
  }) => Promise<void>
  onGenerateCaption: (file: File) => Promise<CaptionSuggestion[]>
}

export function useUploadMetadataForm({
  defaultTitle,
  defaultCaption,
  platformOptions,
  captionSourceFile,
  onConfirm,
  onGenerateCaption,
}: UseUploadMetadataFormParams) {
  const [title, setTitle] = useState(defaultTitle)
  const [caption, setCaption] = useState(defaultCaption)
  const [captionError, setCaptionError] = useState<string | null>(null)
  const [isAiCaptionSelected, setIsAiCaptionSelected] = useState(false)
  const [suggestions, setSuggestions] = useState<CaptionSuggestion[]>([])
  const [selectedPlatforms, setSelectedPlatforms] = useState<PlatformName[]>(
    platformOptions.length > 0 ? [platformOptions[0]] : []
  )

  const canSubmit = useMemo(
    () => title.trim().length > 0 && selectedPlatforms.length > 0,
    [selectedPlatforms.length, title]
  )

  const togglePlatform = (platform: PlatformName, checked: boolean) => {
    setSelectedPlatforms((prev) => {
      if (checked) {
        if (prev.includes(platform)) return prev
        return [...prev, platform]
      }

      return prev.filter((item) => item !== platform)
    })
  }

  const setManualCaption = (value: string) => {
    setCaption(value)
    setIsAiCaptionSelected(false)
  }

  const handleGenerateCaption = async () => {
    if (!captionSourceFile) return
    setCaptionError(null)
    setSuggestions([])

    try {
      const generated = await onGenerateCaption(captionSourceFile)
      setSuggestions(generated)

      if (generated.length === 0) {
        setCaptionError('No caption suggestions were returned.')
      }
    } catch {
      setCaptionError('Could not generate captions. Please try again.')
    }
  }

  const handlePickSuggestion = (suggestion: CaptionSuggestion) => {
    setCaption(suggestion.caption)
    setIsAiCaptionSelected(true)
    setSuggestions([])
  }

  const handleConfirm = async () => {
    if (!canSubmit) return

    await onConfirm({
      title: title.trim(),
      caption: caption.trim(),
      platforms: selectedPlatforms,
    })
  }

  return {
    title,
    caption,
    captionError,
    isAiCaptionSelected,
    suggestions,
    selectedPlatforms,
    canSubmit,
    setTitle,
    setManualCaption,
    togglePlatform,
    handleGenerateCaption,
    handlePickSuggestion,
    handleConfirm,
  }
}
