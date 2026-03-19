import { useMemo, useState } from 'react'

type DraftLibraryItem = {
  id: string
  title: string
  caption: string
  type: 'image' | 'video'
  thumbnailUrl?: string | null
}

type SchedulePayload = {
  libraryItemId: string
  date: Date
  timeLabel: string
  hasMusic?: boolean
  captionOverride?: string
}

type UseNewPostDialogStateParams = {
  initialDate?: Date | null
  initialLibraryItemId?: string | null
  draftItems: DraftLibraryItem[]
  onSchedule: (payload: SchedulePayload) => Promise<void>
}

export function useNewPostDialogState({
  initialDate,
  initialLibraryItemId,
  draftItems,
  onSchedule,
}: UseNewPostDialogStateParams) {
  const initialSelectedItem = useMemo(
    () =>
      (initialLibraryItemId
        ? draftItems.find((item) => item.id === initialLibraryItemId)
        : null) ?? null,
    [draftItems, initialLibraryItemId]
  )

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(initialDate ?? new Date())
  const [selectedTime, setSelectedTime] = useState<string>('09:00 AM')
  const [selectedPlatform, setSelectedPlatform] = useState<string>('Instagram')
  const [selectedLibraryItem, setSelectedLibraryItem] = useState<string | null>(
    initialSelectedItem?.id ?? null
  )
  const [hasMusic, setHasMusic] = useState(false)
  const [caption, setCaption] = useState(initialSelectedItem?.caption ?? '')

  const canSchedule = Boolean(selectedDate && selectedLibraryItem)

  const pickLibraryItem = (item: DraftLibraryItem) => {
    setSelectedLibraryItem(item.id)
    setCaption(item.caption)
  }

  const handleSchedule = async () => {
    if (!selectedDate || !selectedLibraryItem) {
      return
    }

    await onSchedule({
      libraryItemId: selectedLibraryItem,
      date: selectedDate,
      timeLabel: selectedTime,
      hasMusic,
      captionOverride: caption,
    })
  }

  return {
    selectedDate,
    setSelectedDate,
    selectedTime,
    setSelectedTime,
    selectedPlatform,
    setSelectedPlatform,
    selectedLibraryItem,
    hasMusic,
    setHasMusic,
    caption,
    setCaption,
    canSchedule,
    pickLibraryItem,
    handleSchedule,
  }
}
