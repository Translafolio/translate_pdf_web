import type { PDFDocumentProxy } from 'pdfjs-dist'
import { useEffectEvent, useLayoutEffect, type RefObject } from 'react'
import type { WorkspaceView } from '../../../app/searchParams'
import type { PdfPageProps } from '../../../shared/components/pdf/PdfPage'
import { useElementWidth } from '../../../shared/hooks/useElementWidth'
import type { PdfDownload } from '../../../shared/hooks/usePdfDocument'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'
import { useVisiblePage } from '../hooks/useVisiblePage'
import { sheetWidth } from '../utils/sheetWidth'
import styles from '../WorkspacePage.styles'
import OpeningPill from './OpeningPill'
import PageSlot from './PageSlot'

export type PageCanvasProps = {
  scrollRef: RefObject<HTMLDivElement | null>
  view: WorkspaceView
  /** The pages to show, by their number in the original. */
  pages: number[]
  original: PDFDocumentProxy | null
  translated: PDFDocumentProxy | null
  /** Original page number → page number in the translated PDF. */
  translatedPage: ReadonlyMap<number, number>
  /** The first page's height ÷ width, for sheets not drawn yet. */
  aspect: number | null
  /** Page 1 of the original as a picture, until the PDF is there. */
  preview: string | null
  /** What is still to arrive of the PDFs in view. */
  download: PdfDownload | null
  zoom: number
  /** The current page, kept in view when the layout changes. */
  page: number
  onPageInView: (page: number) => void
  onRestore: (page: number) => void
  passageOverlay?: (page: number) => PdfPageProps['overlay']
}

/**
 * The pages on the canvas, one row per page shown. Split view puts the
 * original and its translation in the same row, so both scroll together.
 */
const PageCanvas = ({
  scrollRef,
  view,
  pages,
  original,
  translated,
  translatedPage,
  aspect,
  preview,
  download,
  zoom,
  page,
  onPageInView,
  onRestore,
  passageOverlay,
}: PageCanvasProps) => {
  const canvasWidth = useElementWidth(scrollRef)
  const width = sheetWidth(canvasWidth, view === 'split' ? 2 : 1, zoom)
  const rows = pages.join(',')
  const showOriginal = view !== 'translated'
  const showTranslated = view !== 'original'

  useVisiblePage(scrollRef, rows, onPageInView)

  // Opens at the URL's page, and keeps the current page in view when zoom, the view, the pages or their shape change.
  const restore = useEffectEvent(() => onRestore(page))
  useLayoutEffect(() => {
    restore()
  }, [width, view, aspect, rows])

  return (
    <div ref={scrollRef} className={styles.canvas} tabIndex={0} role="region" aria-label={WORKSPACE_COPY.pages}>
      {download ? <OpeningPill download={download} /> : null}
      {pages.map((number) => (
        <div key={number} className={styles.pageRow} data-page={number}>
          {showOriginal ? (
            <PageSlot
              document={original}
              pageNumber={number}
              width={width}
              aspect={aspect}
              label={WORKSPACE_COPY.originalPage(number)}
              preview={number === 1 ? preview : null}
              pill={number}
            />
          ) : null}
          {showTranslated ? (
            <PageSlot
              document={translated}
              pageNumber={translatedPage.get(number) ?? null}
              width={width}
              aspect={aspect}
              label={WORKSPACE_COPY.translatedPage(number)}
              pill={number}
              overlay={passageOverlay?.(number)}
            />
          ) : null}
        </div>
      ))}
    </div>
  )
}

export default PageCanvas
