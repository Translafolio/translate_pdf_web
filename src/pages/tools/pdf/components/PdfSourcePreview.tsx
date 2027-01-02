import MoveButtons from '../../components/MoveButtons'
import { useState } from 'react'
import PdfPage from '../../../../shared/components/pdf/PdfPage'
import Button from '../../../../shared/components/ui/Button'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import { usePdfDocument } from '../../../../shared/hooks/usePdfDocument'
import { css } from '../../../../styles/css'
import type { PdfToolId, PdfToolSettings } from '../models/pdfTool'
import { previewPages } from '../utils/previewPages'

const grid = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '4',
  alignItems: 'start',
  bg: 'bg.subtle',
  padding: '4',
  borderRadius: 'lg',
})
const figure = css({ margin: '0', display: 'grid', gap: '2', color: 'fg.muted', fontSize: 'sm' })
// Same image settings as the SDK's page_tools.py. This samples a thumbnail,
// whereas the server preserves vector text and only compresses images.
const QUALITY = { low: 85, medium: 70, high: 45 }
const BATCH_SIZE = 12

/** Renders only a window of output pages; PDF.js also skips offscreen canvases. */
const PdfSourcePreview = ({
  path,
  name,
  tool,
  settings,
  onChange,
}: {
  onChange?: (settings: PdfToolSettings) => void
  path: File | string
  name: string
  tool: PdfToolId
  settings: PdfToolSettings
}) => {
  const { document, error, isLoading } = usePdfDocument(path)
  const [offset, setOffset] = useState(0)
  if (isLoading) return <p role="status">Loading preview of {name}…</p>
  if (error || !document)
    return (
      <InlineAlert tone="warning" title="Preview unavailable">
        The PDF can still be submitted if its settings are valid.
      </InlineAlert>
    )
  const arranging = tool === 'reorder' && onChange
  const original = arranging && settings.text.trim() === ''
  const pages = previewPages(original ? 'merge' : tool, settings, document.numPages)
  if ('error' in pages) return <p role="status">Preview: {pages.error}</p>
  const start = Math.min(offset, Math.max(0, Math.ceil(pages.length / BATCH_SIZE) - 1) * BATCH_SIZE)
  return (
    <section aria-label={`Output preview: ${name}`}>
      <h3>{name}</h3>
      <p>
        {pages.length} output pages
        {tool === 'split' ? ' · Each range becomes a separate PDF inside a ZIP.' : ' · One PDF in the displayed order.'}
      </p>
      {tool === 'compress' ? (
        <p>
          Sample at {QUALITY[settings.level]}% JPEG quality. Export compresses images only. The final size may vary and
          no size reduction is guaranteed.
        </p>
      ) : null}
      {arranging && <p>Move a page below or type its new order above.</p>}
      <div className={grid}>
        {pages.slice(start, start + BATCH_SIZE).map(({ page, rotation, group }, index) => (
          <figure className={figure} key={`${start + index}-${page}`}>
            <PdfPage
              document={document}
              pageNumber={page}
              width={tool === 'compress' ? 200 : 120}
              sampleQuality={tool === 'compress' ? QUALITY[settings.level] / 100 : undefined}
              rotation={rotation}
              label={`Source page ${page}, rotation ${rotation}°`}
            />
            <figcaption>
              {tool === 'split' ? `PDF ${group} · ` : ''}Page {page}
              {rotation ? ` · ${rotation}°` : ''}
            </figcaption>
            {arranging && (
              <div>
                <MoveButtons
                  name={`page ${page}`}
                  index={start + index}
                  count={pages.length}
                  onMove={(step) => {
                    const order = pages.map((item) => item.page)
                    const from = start + index
                    const to = from + step
                    order.splice(to, 0, ...order.splice(from, 1))
                    setOffset(Math.floor(to / BATCH_SIZE) * BATCH_SIZE)
                    arranging({ ...settings, text: order.join(', ') })
                  }}
                />
              </div>
            )}
          </figure>
        ))}
      </div>
      {pages.length > BATCH_SIZE ? (
        <div>
          <Button disabled={start === 0} onClick={() => setOffset(Math.max(0, start - BATCH_SIZE))}>
            Previous preview pages
          </Button>
          <span>
            {' '}
            {start + 1}–{Math.min(start + BATCH_SIZE, pages.length)} of {pages.length}{' '}
          </span>
          <Button disabled={start + BATCH_SIZE >= pages.length} onClick={() => setOffset(start + BATCH_SIZE)}>
            Next preview pages
          </Button>
        </div>
      ) : null}
    </section>
  )
}
export default PdfSourcePreview
