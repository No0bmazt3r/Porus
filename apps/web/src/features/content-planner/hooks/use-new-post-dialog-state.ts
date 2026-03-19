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
  platform?: string
  hasMusic?: boolean
  captionOverride?: string
}

type UseNewPostDialogStateParams = {
  initialDate?: Date | null
  initialLibraryItemId?: string | null
  draftItems: DraftLibraryItem[]
  platformOptions?: string[]
  onSchedule: (payload: SchedulePayload) => Promise<void>
}

function getNextHourLabel(fromDate = new Date()): string {
  const next = new Date(fromDate)
  next.setMinutes(0, 0, 0)
  next.setHours(next.getHours() + 1)

  const rawHour = next.getHours()
  const hour12 = rawHour % 12 === 0 ? 12 : rawHour % 12
  const period = rawHour >= 12 ? 'PM' : 'AM'

  return `${String(hour12).padStart(2, '0')}:00 ${period}`
}

export function useNewPostDialogState({
  initialDate,
  initialLibraryItemId,
  draftItems,
  platformOptions = ['Instagram'],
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
  const [selectedTime, setSelectedTime] = useState<string>(getNextHourLabel())
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(
    platformOptions.length > 0 ? [platformOptions[0]] : []
  )
  const [selectedLibraryItem, setSelectedLibraryItem] = useState<string | null>(
    initialSelectedItem?.id ?? null
  )
  const [hasMusic, setHasMusic] = useState(false)
  const [caption, setCaption] = useState(initialSelectedItem?.caption ?? '')

  const canSchedule = Boolean(selectedDate && selectedLibraryItem && selectedPlatforms.length > 0)

  const pickLibraryItem = (item: DraftLibraryItem) => {
    setSelectedLibraryItem(item.id)
    setCaption(item.caption)
  }

  const togglePlatform = (platform: string, checked: boolean) => {
    setSelectedPlatforms((prev) => {
      if (!checked) {
        return prev.filter((item) => item !== platform)
      }

      if (prev.includes(platform)) {
        return prev
      }

      return [...prev, platform]
    })
  }

  const handleSchedule = async () => {
    if (!selectedDate || !selectedLibraryItem) {
      return
    }

    await onSchedule({
      libraryItemId: selectedLibraryItem,
      date: selectedDate,
      timeLabel: selectedTime,
      platform: selectedPlatforms[0],
      hasMusic,
      captionOverride: caption,
    })
  }

  return {
    selectedDate,
    setSelectedDate,
    selectedTime,
    setSelectedTime,
    selectedPlatforms,
    togglePlatform,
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
