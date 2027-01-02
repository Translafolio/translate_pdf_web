import type { PdfFile } from '../../models/api'
import { DOCUMENT_LABELS } from '../../constants/documentLabels'
import styles from './documents.styles'

export type FileSelectionCheckboxProps = {
  file: PdfFile
  checked: boolean
  onChange: (checked: boolean) => void
}

/** A named, keyboard accessible checkbox for selecting a document. */
const FileSelectionCheckbox = ({ file, checked, onChange }: FileSelectionCheckboxProps) => (
  <label className={styles.selection}>
    <input
      type="checkbox"
      checked={checked}
      aria-label={DOCUMENT_LABELS.selectFile(file.name)}
      onChange={(event) => onChange(event.target.checked)}
    />
  </label>
)

export default FileSelectionCheckbox
