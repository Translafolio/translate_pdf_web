import { useEffect, useState } from 'react'

/** The value once it has stopped changing for this long, so typing sends few requests. */
export const useDebouncedValue = <T>(value: T, delayMs = 250): T => {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(value), delayMs)
    return () => window.clearTimeout(timer)
  }, [value, delayMs])
  return settled
}
