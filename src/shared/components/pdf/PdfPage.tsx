import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNearViewport } from '../../hooks/useNearViewport'
import { cx } from '../../utils/cx'
import { queueRender, RENDER_PRIORITY } from '../../utils/pdf/renderQueue'
import styles from './pdf.styles'

/** Pages are drawn at most this much denser than CSS pixels. */
const MAX_DEVICE_PIXEL_RATIO = 2
/** US Letter, until the page's own size is known. */
const DEFAULT_ASPECT = 11 / 8.5

export type PdfPageProps = {
  document: PDFDocumentProxy
  /** 1-based, in this document. */
  pageNumber: number
  /** Width in CSS pixels; the height follows the page's shape. */
  width: number
  /** Height ÷ width to assume until this page is read, such as the first page's. */
  aspectHint?: number | null
  /** Additional clockwise rotation, composed with the PDF page rotation. */
  rotation?: number
  /** Optional JPEG sample for the compression tool only. */
  sampleQuality?: number
  /** Accessible name of the page sheet. Leave it out where the page is decorative, such as in a labelled button. */
  label?: string
  className?: string
  /** Drawing order among pages near the screen; see RENDER_PRIORITY. */
  priority?: number
  /** A picture of the page that shows until it is drawn. */
  preview?: string | null
  /** Drawn over the page, such as a page number pill. */
  children?: ReactNode
  /** Interactive content aligned with the drawn PDF. */
  overlay?: (page: PdfPageOverlay) => ReactNode
}

export type PdfPageOverlay = {
  canvas: HTMLCanvasElement
  width: number
  height: number
  rotation: number
  scale: number
}

type DrawnPage = Pick<PdfPageProps, 'document' | 'pageNumber' | 'width' | 'rotation'> & { surface: PdfPageOverlay }

// Keep old coordinates off the canvas while a different page or zoom level draws.
const alignedSurface = (drawn: DrawnPage | undefined, current: Omit<DrawnPage, 'surface'>) =>
  drawn?.document === current.document &&
  drawn.pageNumber === current.pageNumber &&
  drawn.width === current.width &&
  drawn.rotation === current.rotation
    ? drawn.surface
    : null

const sheetRole = (label: string | undefined, interactive: boolean) =>
  label ? (interactive ? 'group' : 'img') : undefined

const isCancel = (error: unknown) => error instanceof Error && error.name === 'RenderingCancelledException'

/** One PDF page as a white sheet, drawn with pdf.js only while it is near the screen. */
const PdfPage = ({
  document,
  pageNumber,
  width,
  aspectHint,
  rotation = 0,
  sampleQuality,
  label,
  className,
  priority = RENDER_PRIORITY.page,
  preview,
  children,
  overlay,
}: PdfPageProps) => {
  const sheet = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const near = useNearViewport(sheet)
  const [measured, setMeasured] = useState<number | null>(null)
  const aspect = measured ?? aspectHint ?? DEFAULT_ASPECT
  const [failed, setFailed] = useState(false)
  const [sample, setSample] = useState<string>()
  const [drawn, setDrawn] = useState(false)
  const [laidOut, setLaidOut] = useState<DrawnPage>()

  useEffect(() => {
    // The canvas is always mounted, so the ref is set when effects run.
    const target = canvas.current as HTMLCanvasElement
    if (!near) {
      // Frees the bitmap of pages far from the screen.
      target.width = 0
      target.height = 0
      return
    }
    let task: RenderTask | null = null
    let stopped = false
    // Queued work is dropped on cleanup, so a draw that starts is always wanted.
    const draw = async () => {
      try {
        const page = await document.getPage(pageNumber)
        if (stopped) return
        const pageRotation = ((((page.rotate ?? 0) + rotation) % 360) + 360) % 360
        const base = page.getViewport({ scale: 1, rotation: pageRotation })
        setMeasured(base.height / base.width)
        const density = Math.min(window.devicePixelRatio || 1, MAX_DEVICE_PIXEL_RATIO)
        const viewport = page.getViewport({ scale: (width / base.width) * density, rotation: pageRotation })
        target.width = Math.ceil(viewport.width)
        target.height = Math.ceil(viewport.height)
        task = page.render({ canvas: target, viewport, background: '#ffffff' })
        await task.promise
        if (stopped) return
        if (sampleQuality) setSample(target.toDataURL('image/jpeg', sampleQuality))
        const unrotated = page.getViewport({ scale: 1, rotation: 0 })
        setLaidOut({
          document,
          pageNumber,
          width,
          rotation,
          surface: {
            canvas: target,
            width: unrotated.width,
            height: unrotated.height,
            rotation: pageRotation,
            scale: width / base.width,
          },
        })
        setFailed(false)
        setDrawn(true)
      } catch (error) {
        if (!stopped && !isCancel(error)) setFailed(true)
      }
    }
    const dropQueued = queueRender(priority, draw)
    return () => {
      stopped = true
      dropQueued()
      task?.cancel()
    }
  }, [document, pageNumber, width, near, priority, rotation, sampleQuality])

  const surface = near && alignedSurface(laidOut, { document, pageNumber, width, rotation })

  return (
    <div
      ref={sheet}
      className={cx(styles.sheet, className)}
      style={{ width, height: Math.round(width * aspect) }}
      role={sheetRole(label, Boolean(overlay))}
      aria-label={label || undefined}
      aria-hidden={label || overlay ? undefined : true}
      data-failed={failed || undefined}
    >
      <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
      {preview && !drawn ? <img src={preview} alt="" className={styles.preview} /> : null}
      {sampleQuality && sample && <img className={styles.preview} alt="" src={sample} />}
      {children}
      {overlay && surface ? overlay(surface) : null}
    </div>
  )
}

export default PdfPage
