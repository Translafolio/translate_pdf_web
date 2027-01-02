import { Link } from '@tanstack/react-router'
import type { DragEvent } from 'react'
import type { PdfFile } from '../../models/api'
import { writeDraggedFile } from '../../utils/files/fileDrag'
import styles from './documents.styles'

export type DocumentNameLinkProps = { file: PdfFile }

const startDragging = (event: DragEvent<HTMLAnchorElement>, file: PdfFile) => {
  writeDraggedFile(event.dataTransfer, file)
}

/** A file link that can be dropped on a folder in the library. */
const DocumentNameLink = ({ file }: DocumentNameLinkProps) => (
  <Link
    to="/documents/$fileId"
    params={{ fileId: file.id }}
    className={styles.nameLink}
    title={file.name}
    draggable
    onDragStart={(event) => startDragging(event, file)}
  >
    {file.name}
  </Link>
)

export default DocumentNameLink
