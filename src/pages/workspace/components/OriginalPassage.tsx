import { useEffect, useRef } from 'react'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import type { BoundingBox } from '../../../shared/models/api'
import { css } from '../../../styles/css'
import { boxStyle } from '../utils/passageOverlay'

type Props = { original: PDFDocumentProxy; page: number; box: BoundingBox; scale: number }

/** Render only the removed translation's source rectangle, in the unrotated overlay. */
const OriginalPassage = ({ original, page, box, scale }: Props) => {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let task: RenderTask | undefined
    let stopped = false
    const draw = async () => {
      const source = await original.getPage(page)
      if (stopped) return
      const canvas = ref.current!
      canvas.hidden = false
      const density = Math.min(2, window.devicePixelRatio) * scale
      canvas.width = Math.ceil(box.width * density)
      canvas.height = Math.ceil(box.height * density)
      const viewport = source.getViewport({
        scale: density,
        rotation: 0,
        offsetX: -box.x * density,
        offsetY: -box.y * density,
      })
      task = source.render({ canvas, viewport })
      await task.promise
    }
    void draw().catch(() => {
      // Navigation can release the document before PDF.js finishes the crop.
      if (!stopped) ref.current!.hidden = true
    })
    return () => {
      stopped = true
      task?.cancel()
    }
  }, [original, page, box, scale])
  return (
    <canvas
      aria-hidden="true"
      ref={ref}
      className={css({ position: 'absolute', pointerEvents: 'none' })}
      style={boxStyle(box, scale)}
    />
  )
}
export default OriginalPassage
