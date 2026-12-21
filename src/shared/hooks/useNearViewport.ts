import { useEffect, useState, type RefObject } from 'react'

/**
 * Whether the element is within `margin` of the viewport, kept up to date, so
 * long lists can draw only what is near the screen.
 */
export const useNearViewport = (ref: RefObject<Element | null>, margin = '600px') => {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1)
        if (entry) setNear(entry.isIntersecting)
      },
      { rootMargin: margin },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, margin])
  return near
}
