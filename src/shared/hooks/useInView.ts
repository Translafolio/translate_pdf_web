import { useEffect, useState, type RefObject } from 'react'

const MARGIN = '200px'

/** Becomes true once the element nears the viewport, and stays true. */
export const useInView = (ref: RefObject<Element | null>) => {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element || inView) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setInView(true)
      },
      { rootMargin: MARGIN },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, inView])
  return inView
}
