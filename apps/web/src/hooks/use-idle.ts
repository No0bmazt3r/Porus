import { useEffect, useRef, useState, useCallback } from 'react'

interface UseIdleOptions {
  /**
   * Time in milliseconds before the user is considered idle.
   * @default 900000 (15 minutes)
   */
  idleTimeoutMs?: number
  /**
   * Time in milliseconds for the warning countdown.
   * @default 60000 (1 minute)
   */
  warningDurationMs?: number
  /**
   * Whether to enable the idle timer.
   * @default true
   */
  enabled?: boolean
  /**
   * Callback when the idle threshold is reached (warning starts).
   */
  onIdle?: () => void
  /**
   * Callback when the warning countdown completes (timeout).
   */
  onTimeout?: () => void
  /**
   * Callback when the user becomes active after being idle (reset).
   */
  onActive?: () => void
}

const ACTIVITY_EVENTS = ['mousedown', 'keydown', 'scroll', 'touchstart']

/**
 * A hook for detecting user inactivity and managing a countdown warning.
 * Follows SRP by focusing only on activity tracking and timer management.
 */
export function useIdle({
  idleTimeoutMs = 15 * 60 * 1000,
  warningDurationMs = 60 * 1000,
  enabled = true,
  onIdle,
  onTimeout,
  onActive,
}: UseIdleOptions = {}) {
  const [isIdle, setIsIdle] = useState(false)
  const [countdown, setCountdown] = useState(warningDurationMs / 1000)
  
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const resetTimers = useCallback(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current)
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current)
  }, [])

  const startIdleTimer = useCallback(() => {
    resetTimers()
    if (enabled && !isIdle) {
      idleTimerRef.current = setTimeout(() => {
        setIsIdle(true)
        setCountdown(warningDurationMs / 1000)
        onIdle?.()
      }, idleTimeoutMs)
    }
  }, [enabled, isIdle, idleTimeoutMs, warningDurationMs, onIdle, resetTimers])

  const stayActive = useCallback(() => {
    if (isIdle) {
      setIsIdle(false)
      onActive?.()
    }
    startIdleTimer()
  }, [isIdle, onActive, startIdleTimer])

  // Activity detection
  useEffect(() => {
    if (!enabled) {
      resetTimers()
      return
    }

    const handleActivity = () => {
      // Only reset the main idle timer if we aren't already in the "warning" state
      if (!isIdle) {
        startIdleTimer()
      }
    }

    startIdleTimer()
    ACTIVITY_EVENTS.forEach((event) => {
      window.addEventListener(event, handleActivity)
    })

    return () => {
      resetTimers()
      ACTIVITY_EVENTS.forEach((event) => {
        window.removeEventListener(event, handleActivity)
      })
    }
  }, [enabled, isIdle, startIdleTimer, resetTimers])

  // Countdown management
  useEffect(() => {
    if (isIdle) {
      countdownTimerRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            if (countdownTimerRef.current) clearInterval(countdownTimerRef.current)
            onTimeout?.()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current)
    }
  }, [isIdle, onTimeout])

  return {
    isIdle,
    countdown,
    stayActive,
  }
}
