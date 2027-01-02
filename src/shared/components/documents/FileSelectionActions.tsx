import { useNavigate } from '@tanstack/react-router'
import { FolderInput, Languages, X } from 'lucide-react'
import type { PdfFile } from '../../models/api'
import { useDroppedPdf } from '../../stores/useDroppedPdf'
import { useMoveToFolder } from '../../stores/useMoveToFolder'
import { DOCUMENT_LABELS } from '../../constants/documentLabels'
import Button from '../ui/Button'
import styles from './documents.styles'

export type FileSelectionActionsProps = {
  files: PdfFile[]
  onClear: () => void
}

/** Batch actions for the documents selected in a library listing. */
const FileSelectionActions = ({ files, onClear }: FileSelectionActionsProps) => {
  const navigate = useNavigate()
  if (files.length === 0) return null

  const translate = () => {
    useDroppedPdf.getState().setStored(files)
    void navigate({ to: '/translate' })
  }
  const move = () => useMoveToFolder.getState().showMany(files)

  return (
    <div className={styles.selectionToolbar} role="group" aria-label={DOCUMENT_LABELS.selected(files.length)}>
      <span>{DOCUMENT_LABELS.selected(files.length)}</span>
      <Button size="sm" variant="secondary" leadingIcon={<Languages />} onClick={translate}>
        {DOCUMENT_LABELS.translateSelected}
      </Button>
      <Button size="sm" variant="secondary" leadingIcon={<FolderInput />} onClick={move}>
        {DOCUMENT_LABELS.moveSelected}
      </Button>
      <Button size="sm" variant="ghost" leadingIcon={<X />} onClick={onClear}>
        {DOCUMENT_LABELS.clearSelection}
      </Button>
    </div>
  )
}

export default FileSelectionActions
