import { useState } from 'react'
import { libraryItems } from '../data/library-items'
import {
  type ContentItem,
  type StatusFilter,
  type PlatformFilter,
  type ViewMode,
} from '../types'

export function useContentLibrary() {
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [filterStatus, setFilterStatus] = useState<StatusFilter>('All')
  const [filterPlatform, setFilterPlatform] = useState<PlatformFilter>('All')
  const [selected, setSelected] = useState<number[]>([])

  const toggleSelect = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const filtered = libraryItems.filter((item) => {
    const statusOk = filterStatus === 'All' || item.status === filterStatus
    const platformOk =
      filterPlatform === 'All' ||
      item.platforms.includes(
        filterPlatform as ContentItem['platforms'][number]
      )
    return statusOk && platformOk
  })

  return {
    viewMode,
    setViewMode,
    filterStatus,
    setFilterStatus,
    filterPlatform,
    setFilterPlatform,
    selected,
    setSelected,
    toggleSelect,
    filtered,
  }
}
