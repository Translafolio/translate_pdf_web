import { useEffect, useEffectEvent, type RefObject } from 'react'

const THRESHOLDS = [0, 0.1, 0.25, 0.5, 0.75, 1]

/**
 * Reports the page that fills most of the scroll area as the user scrolls.
 * Page rows carry `data-page` with their page number.
 */
export const useVisiblePage = (
  container: RefObject<HTMLElement | null>,
  /** Identifies the rows, so new ones are watched too. */
  rows: string,
  onPage: (page: number) => void,
) => {
  const report = useEffectEvent(onPage)

  useEffect(() => {
    const root = container.current
    if (!root || rows === '') return
    const ratios = new Map<number, number>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const page = Number((entry.target as HTMLElement).dataset.page)
          if (entry.isIntersecting) ratios.set(page, entry.intersectionRect.height)
          else ratios.delete(page)
        }
        let best: number | null = null
        let bestHeight = 0
        for (const [page, height] of ratios) {
          if (height > bestHeight || (height === bestHeight && best !== null && page < best)) {
            best = page
            bestHeight = height
          }
        }
        if (best !== null) report(best)
      },
      { root, threshold: THRESHOLDS },
    )
    for (const row of root.querySelectorAll('[data-page]')) observer.observe(row)
    return () => observer.disconnect()
  }, [container, rows])
}
