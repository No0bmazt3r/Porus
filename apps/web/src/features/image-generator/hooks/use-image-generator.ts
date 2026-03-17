import { useState } from 'react'
import { GRADIENTS } from '../constants'
import { sampleImages } from '../data/images-data'
import { type GeneratedImage, type ViewMode, type Filter } from '../types'

function getRandomGradient(): string {
  return GRADIENTS[Math.floor(Math.random() * GRADIENTS.length)]
}

export function useImageGenerator() {
  const [images, setImages] = useState<GeneratedImage[]>(sampleImages)
  const [isGenerating, setIsGenerating] = useState(false)
  const [view, setView] = useState<ViewMode>('grid')
  const [filter, setFilter] = useState<Filter>('all')
  const [selected, setSelected] = useState<number[]>([])

  const toggleSelect = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const handleGenerate = (prompt: string) => {
    setIsGenerating(true)

    const newImage: GeneratedImage = {
      id: Date.now(),
      prompt,
      imageUrl: '',
      gradient: getRandomGradient(),
      createdAt: new Date(),
      status: 'generating',
    }

    setImages((prev) => [newImage, ...prev])

    setTimeout(() => {
      setImages((prev) =>
        prev.map((img) =>
          img.id === newImage.id
            ? { ...img, status: 'completed' as const }
            : img
        )
      )
      setIsGenerating(false)
    }, 2000)
  }

  const handleDeleteSelected = () => {
    setImages((prev) => prev.filter((img) => !selected.includes(img.id)))
    setSelected([])
  }

  const handlePromptClick = (_text: string) => {
    // This can be expanded later
  }

  return {
    images,
    isGenerating,
    view,
    setView,
    filter,
    setFilter,
    selected,
    toggleSelect,
    handleGenerate,
    handleDeleteSelected,
    handlePromptClick,
  }
}
