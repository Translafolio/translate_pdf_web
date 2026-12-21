import { useEffect, useState, type RefObject } from 'react'

/** The element's content width in CSS pixels, kept up to date as it resizes. */
export const useElementWidth = (ref: RefObject<Element | null>) => {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver((entries) => {
      const entry = entries.at(-1)
      if (entry) setWidth(Math.floor(entry.contentRect.width))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return width
}
