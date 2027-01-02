import type { PdfFile } from '../../models/api'

export const FILE_DRAG_TYPE = 'application/x-transfolio-file'

export type DraggedFile = { id: string; folderId: string | null }

const fileReference = (file: PdfFile): DraggedFile => ({ id: file.id, folderId: file.folder_id })

const uniqueFiles = (files: DraggedFile[]) => [...new Map(files.map((file) => [file.id, file])).values()]
const uniquePdfFiles = (files: PdfFile[]) => [...new Map(files.map((file) => [file.id, file])).values()]

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const parseReference = (value: unknown): DraggedFile | null => {
  if (!isRecord(value)) return null
  const { id, folderId } = value
  if (typeof id !== 'string' || id.length === 0) return null
  if (folderId !== null && typeof folderId !== 'string') return null
  return { id, folderId }
}

const createDragImage = (label: string) => {
  const ghost = document.createElement('div')
  ghost.setAttribute('aria-hidden', 'true')
  ghost.style.cssText = [
    'position:fixed',
    'top:-1000px',
    'left:-1000px',
    'display:flex',
    'align-items:center',
    'gap:8px',
    'box-sizing:border-box',
    'width:max-content',
    'max-width:240px',
    'height:42px',
    'padding:6px 10px',
    'border-radius:10px',
    'background:var(--chakra-colors-bg-panel, #fff)',
    'color:var(--chakra-colors-fg, #20242b)',
    'box-shadow:0 6px 16px rgb(0 0 0 / 18%)',
    'font:500 13px/1.2 system-ui, sans-serif',
    'pointer-events:none',
  ].join(';')

  const badge = document.createElement('span')
  badge.textContent = 'PDF'
  badge.style.cssText = [
    'display:grid',
    'place-items:center',
    'flex:0 0 26px',
    'width:26px',
    'height:28px',
    'border-radius:5px',
    'background:var(--chakra-colors-color-palette-subtle, #edf2f7)',
    'color:var(--chakra-colors-color-palette-fg, #2b6cb0)',
    'font-size:8px',
    'font-weight:700',
  ].join(';')

  const text = document.createElement('span')
  text.textContent = label
  text.style.cssText = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap'
  ghost.append(badge, text)
  return ghost
}

export const writeDraggedFiles = (transfer: DataTransfer, files: PdfFile[]) => {
  const references = uniqueFiles(files.map(fileReference))
  const payload = references.length === 1 ? references[0] : { files: references }
  transfer.setData(FILE_DRAG_TYPE, JSON.stringify(payload))
  transfer.effectAllowed = 'move'
}

/** Starts a file move, including every selected file when the dragged file is selected. */
export const startFileDrag = (transfer: DataTransfer, file: PdfFile, selectedFiles: PdfFile[] = []) => {
  const files = uniquePdfFiles(selectedFiles.some((selected) => selected.id === file.id) ? selectedFiles : [file])
  writeDraggedFiles(transfer, files)

  const ghost = createDragImage(files.length === 1 ? files[0].name : `${files.length} selected`)
  document.body.append(ghost)
  transfer.setDragImage(ghost, 16, 20)
  setTimeout(() => ghost.remove(), 0)
}

/** Backwards-compatible single-file writer. */
export const writeDraggedFile = (transfer: DataTransfer, file: PdfFile) => writeDraggedFiles(transfer, [file])

export const acceptsDraggedFile = (transfer: DataTransfer) => Array.from(transfer.types).includes(FILE_DRAG_TYPE)

export const readDraggedFiles = (transfer: DataTransfer): DraggedFile[] => {
  if (!acceptsDraggedFile(transfer)) return []
  try {
    const payload: unknown = JSON.parse(transfer.getData(FILE_DRAG_TYPE))
    const single = parseReference(payload)
    if (single) return [single]
    if (!isRecord(payload) || !Array.isArray(payload.files)) return []
    const references = payload.files.map(parseReference)
    if (references.some((file) => file === null)) return []
    return uniqueFiles(references as DraggedFile[])
  } catch {
    return []
  }
}

export const readDraggedFile = (transfer: DataTransfer): DraggedFile | null => readDraggedFiles(transfer)[0] ?? null
