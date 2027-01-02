import type { PDFDocumentProxy } from 'pdfjs-dist'
import OriginalPassage from './OriginalPassage'
import { useLayoutEffect, useRef, type PointerEvent } from 'react'
import { css } from '../../../styles/css'
import type { PdfPageOverlay } from '../../../shared/components/pdf/PdfPage'
import type { BoundingBox } from '../../../shared/models/api'
import { PASSAGE_COPY } from '../constants/passageEditorCopy'
import type { PassageEditor } from '../hooks/usePassageEditor'
import { usePageBlocks } from '../hooks/usePageBlocks'
import type { PassagePreviews, PassageValues } from '../models/passageEditor'
import { DEFAULT_BACKGROUND_COLOR, passageValues, sameBox } from '../utils/passageDraft'
import { boxStyle, pageDelta, paperColor, sheetTransform } from '../utils/passageOverlay'

const layer = css({ position: 'absolute', top: '0', left: '0', transformOrigin: 'top left', pointerEvents: 'none' })
const mask = css({ position: 'absolute', pointerEvents: 'none' })
const previewText = css({
  position: 'absolute',
  inset: '0',
  color: '#000000',
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
  overflow: 'hidden',
  lineHeight: '1.15',
  margin: 0,
})
const selectBox = css({
  position: 'absolute',
  pointerEvents: 'auto',
  border: '0',
  padding: '0',
  background: 'transparent',
  cursor: 'pointer',
  _hover: { outline: '1px dotted #2284ff' },
  _focusVisible: { outline: '2px dotted #2284ff' },
  '&[aria-pressed=true]': { outline: '2px dotted #2284ff', cursor: 'move', touchAction: 'none' },
  '&:disabled': { cursor: 'default' },
})
const resizeHandle = css({
  position: 'absolute',
  pointerEvents: 'auto',
  width: '12px',
  height: '12px',
  border: '2px solid #2284ff',
  background: '#ffffff',
  borderRadius: '2px',
  padding: '0',
  cursor: 'nwse-resize',
  touchAction: 'none',
  transform: 'translate(-50%, -50%)',
  _focusVisible: { outline: '2px solid #005dde', outlineOffset: '2px' },
})

const Paper = ({ box, surface }: { box: BoundingBox; surface: PdfPageOverlay }) => {
  const paper = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    paper.current!.style.backgroundColor = paperColor(box, surface)
  }, [box, surface])
  return <div ref={paper} aria-hidden="true" className={mask} style={boxStyle(box, surface.scale)} />
}

const Preview = ({
  values,
  surface,
  language,
  custom,
}: {
  values: PassageValues
  surface: PdfPageOverlay
  language: string
  custom: boolean
}) => {
  const {
    bbox,
    translated_text: content,
    background_enabled,
    background_color,
    background_opacity,
    text_opacity,
  } = values
  const text = content.replace(/<\/?(?:b|i|sub|sup)>/gi, '')
  const font = Math.min(
    values.font_size ?? 12,
    bbox.height / 1.15,
    Math.sqrt(((bbox.width * bbox.height) / Math.max(1, text.length)) * 1.3),
  )
  return (
    <div aria-hidden="true" className={mask} style={boxStyle(bbox, surface.scale)}>
      {(background_enabled ?? custom) ? (
        <div
          className={previewText}
          style={{ backgroundColor: background_color ?? DEFAULT_BACKGROUND_COLOR, opacity: background_opacity ?? 1 }}
        />
      ) : null}
      <p
        className={previewText}
        lang={language}
        dir="auto"
        style={{ fontSize: font * surface.scale, opacity: text_opacity ?? 1 }}
      >
        {text}
      </p>
    </div>
  )
}

type Props = {
  runId: string
  page: number
  language: string
  surface: PdfPageOverlay
  original?: PDFDocumentProxy | null
  saved?: PassagePreviews
  editor?: PassageEditor
}

type Drag = { x: number; y: number; box: BoundingBox; resize: boolean }
const NEW_BOX = 'new'

/** Interactive children of the viewer's rendered PDF page. */
const PassageOverlay = ({ runId, page, language, surface, original, saved, editor }: Props) => {
  const passages = usePageBlocks(runId, page, true)
  const blocks = passages.data ?? []
  const drag = useRef<Drag | null>(null)
  const draft = editor?.draft
  const selected = draft?.block?.id ?? NEW_BOX
  const dirty = Boolean(draft && editor?.dirty)
  const published = { ...saved }
  if (dirty && draft?.block && !Object.hasOwn(published, selected)) published[selected] = draft.block.bbox
  const box = draft?.values.show_original ? undefined : draft?.values.bbox
  const locked = Boolean(editor?.locked)

  const begin = (event: PointerEvent<HTMLButtonElement>, bounds: BoundingBox, resize: boolean) => {
    if (event.button !== 0) return
    editor?.beginResize()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY, box: bounds, resize }
  }
  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const from = drag.current
    if (!from) return
    const step = pageDelta(event.clientX - from.x, event.clientY - from.y, surface)
    const bbox = from.resize
      ? { ...from.box, width: from.box.width + step.x, height: from.box.height + step.y }
      : { ...from.box, x: from.box.x + step.x, y: from.box.y + step.y }
    editor?.resize(bbox, surface)
  }
  const end = () => {
    drag.current = null
    editor?.endResize()
  }

  return (
    <div
      className={layer}
      style={{
        width: surface.width * surface.scale,
        height: surface.height * surface.scale,
        transform: sheetTransform(surface),
      }}
    >
      {passages.data
        ? Object.entries(published).map(([id, prior]) =>
            prior ? <Paper key={id} box={prior} surface={surface} /> : null,
          )
        : null}
      {blocks.map((block) => {
        const active = editor && draft && block.id === selected
        const values = active ? draft.values : passageValues(block)
        const custom = Boolean(
          values.font_size != null ||
          block.added ||
          block.original_bbox ||
          !sameBox(values.bbox, block.bbox) ||
          values.background_color ||
          values.background_opacity != null ||
          values.text_opacity != null,
        )
        const source = block.original_bbox ?? block.bbox
        const edited = Object.hasOwn(published, block.id) || (active && dirty)
        return (
          <div key={block.id}>
            {edited && values.show_original && original ? (
              <OriginalPassage original={original} page={page} box={source} scale={surface.scale} />
            ) : null}
            {edited && !values.show_original && !(active && draft.remove) ? (
              <Preview values={values} surface={surface} language={language} custom={custom} />
            ) : null}
            {editor ? (
              <button
                className={selectBox}
                type="button"
                aria-label={PASSAGE_COPY.passage(block.order)}
                aria-pressed={Boolean(active)}
                disabled={locked || (dirty && !active)}
                style={boxStyle(values.show_original ? source : values.bbox, surface.scale)}
                onClick={() => {
                  if (!active) editor.choose(block)
                }}
                onPointerDown={(event) => {
                  if (active && !draft.remove && !values.show_original) begin(event, values.bbox, false)
                }}
                onPointerMove={move}
                onLostPointerCapture={end}
              />
            ) : null}
          </div>
        )
      })}
      {draft && !draft.block ? (
        <>
          <Preview values={draft.values} surface={surface} language={language} custom />
          <button
            type="button"
            className={selectBox}
            aria-label={PASSAGE_COPY.newBox}
            aria-pressed="true"
            disabled={locked}
            style={boxStyle(draft.values.bbox, surface.scale)}
            onPointerDown={(event) => begin(event, draft.values.bbox, false)}
            onPointerMove={move}
            onLostPointerCapture={end}
          />
        </>
      ) : null}
      {box && !draft?.remove && !locked ? (
        <button
          type="button"
          className={resizeHandle}
          aria-label={PASSAGE_COPY.resize}
          style={{ left: (box.x + box.width) * surface.scale, top: (box.y + box.height) * surface.scale }}
          onPointerDown={(event) => begin(event, box, true)}
          onPointerMove={move}
          onLostPointerCapture={end}
        />
      ) : null}
    </div>
  )
}

export default PassageOverlay
