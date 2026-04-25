import { useMemo, useState } from 'react'
import { type PlatformName } from '../types'

type UseUploadMetadataFormParams = {
  defaultTitle: string
  defaultCaption: string
  platformOptions: PlatformName[]
  onConfirm: (payload: {
    title: string
    caption: string
    platforms: PlatformName[]
  }) => Promise<void>
}

export function useUploadMetadataForm({
  defaultTitle,
  defaultCaption,
  platformOptions,
  onConfirm,
}: UseUploadMetadataFormParams) {
  const [title, setTitle] = useState(defaultTitle)
  const [caption, setCaption] = useState(defaultCaption)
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
    selectedPlatforms,
    canSubmit,
    setTitle,
    setCaption,
    togglePlatform,
    handleConfirm,
  }
}
