import { useState } from 'react'

export function useContentPlanner() {
  const [view, setView] = useState<'month' | 'week'>('month')
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date())
  const [showNewPost, setShowNewPost] = useState(false)

  return {
    view,
    setView,
    currentMonth,
    setCurrentMonth,
    selectedDate,
    setSelectedDate,
    showNewPost,
    setShowNewPost,
  }
}
