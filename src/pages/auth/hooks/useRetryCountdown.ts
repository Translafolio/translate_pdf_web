import { useEffect, useState } from 'react'

const TICK_MS = 1000

/** Counts down the server's Retry-After, so the form can say when to try again. */
export const useRetryCountdown = () => {
  const [deadline, setDeadline] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (deadline === null) return
    const timer = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= deadline) setDeadline(null)
    }, TICK_MS)
    return () => window.clearInterval(timer)
  }, [deadline])

  const start = (seconds: number) => {
    const current = Date.now()
    setNow(current)
    setDeadline(current + seconds * 1000)
  }

  const secondsLeft = deadline === null ? 0 : Math.max(0, Math.ceil((deadline - now) / 1000))
  return { secondsLeft, start }
}
