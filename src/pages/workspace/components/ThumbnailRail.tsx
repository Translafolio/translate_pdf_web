import { Check } from 'lucide-react'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import PdfPage from '../../../shared/components/pdf/PdfPage'
import { RENDER_PRIORITY } from '../../../shared/utils/pdf/renderQueue'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'
import styles from '../WorkspacePage.module.css'

const THUMB_WIDTH = 92
/** Room for a portrait page, its number and the gap, so rows can be windowed. */
const ROW_HEIGHT = Math.round(THUMB_WIDTH * (11 / 8.5)) + 36
const OVERSCAN = 4

export type ThumbnailRailProps = {
  document: PDFDocumentProxy | null
  /** Page 1 as a picture, until the PDF is there. */
  preview: string | null
  pageCount: number
  page: number
  /** The pages the shown run translated, to stand out; null when it translated all. */
  translated: number[] | null
  onSelect: (page: number) => void
  onStep: (direction: 1 | -1) => void
}

/**
 * Page thumbnails. Only the rows near the visible part are mounted, so a
 * long PDF stays light (PLAN.md §5.4).
 */
const ThumbnailRail = ({ document, preview, pageCount, page, translated, onSelect, onStep }: ThumbnailRailProps) => {
  const list = useRef<HTMLDivElement>(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [height, setHeight] = useState(0)

  useEffect(() => {
    const element = list.current
    if (!element) return
    const observer = new ResizeObserver((entries) => {
      const entry = entries.at(-1)
      if (entry) setHeight(entry.contentRect.height)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // Keeps the current page's thumbnail in view, and focused when focus was in the rail.
  useEffect(() => {
    const element = list.current
    if (!element) return
    const top = (page - 1) * ROW_HEIGHT
    if (top < element.scrollTop) element.scrollTop = top
    else if (top + ROW_HEIGHT > element.scrollTop + element.clientHeight) {
      element.scrollTop = top + ROW_HEIGHT - element.clientHeight
    }
    if (element.contains(window.document.activeElement)) {
      element.querySelector<HTMLButtonElement>(`[data-thumb="${page}"]`)?.focus({ preventScroll: true })
    }
  }, [page])

  const first = Math.max(1, Math.floor(scrollTop / ROW_HEIGHT) + 1 - OVERSCAN)
  const last = Math.min(pageCount, Math.ceil((scrollTop + height) / ROW_HEIGHT) + OVERSCAN)
  const rows = last >= first ? Array.from({ length: last - first + 1 }, (_, index) => first + index) : []

  const highlighted = new Set(translated)
  const stateOf = (row: number) => {
    if (!translated) return undefined
    return highlighted.has(row) ? 'translated' : 'untranslated'
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    event.preventDefault()
    event.stopPropagation()
    onStep(event.key === 'ArrowUp' ? -1 : 1)
  }

  return (
    <nav className={styles.rail} aria-label={WORKSPACE_COPY.thumbnails}>
      <div
        ref={list}
        className={styles.railList}
        onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        onKeyDown={onKeyDown}
      >
        <div className={styles.railSpace} style={{ height: pageCount * ROW_HEIGHT }}>
          {rows.map((row) => (
            <button
              key={row}
              type="button"
              data-thumb={row}
              className={styles.thumb}
              style={{ top: (row - 1) * ROW_HEIGHT, height: ROW_HEIGHT }}
              data-state={stateOf(row)}
              aria-label={highlighted.has(row) ? WORKSPACE_COPY.thumbnailTranslated(row) : WORKSPACE_COPY.thumbnail(row)}
              aria-current={row === page ? 'page' : undefined}
              tabIndex={row === page ? 0 : -1}
              onClick={() => onSelect(row)}
            >
              {document ? (
                <PdfPage
                  document={document}
                  pageNumber={row}
                  width={THUMB_WIDTH}
                  priority={RENDER_PRIORITY.thumbnail}
                  className={styles.thumbSheet}
                  preview={row === 1 ? preview : null}
                />
              ) : (
                <span className={styles.thumbPlaceholder}>{row === 1 && preview ? <img src={preview} alt="" /> : null}</span>
              )}
              <span className={styles.thumbNumber}>
                {highlighted.has(row) ? <Check aria-hidden="true" size={12} strokeWidth={3} /> : null}
                {row}
              </span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  )
}

export default ThumbnailRail
