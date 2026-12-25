import type { UseQueryResult } from '@tanstack/react-query'
import { TRANSLATE_LABELS } from '../../constants/translateLabels'
import type { PdfFile } from '../../models/api'
import { formatBytes, formatDate } from '../../utils/format'
import Button from '../ui/Button'
import InlineAlert from '../ui/InlineAlert'
import Select from '../ui/Select'

export type ExistingFileFieldProps = {
  files: UseQueryResult<PdfFile[]>
  fileId: string
  onFileChange: (file: PdfFile) => void
  error?: string
}

const describe = (file: PdfFile) =>
  `${TRANSLATE_LABELS.pageSummary(file.page_count)} · ${formatBytes(file.size_bytes)} · ${formatDate(file.created_at)}`

/** A searchable list of the PDFs the account already has. */
const ExistingFileField = ({ files, fileId, onFileChange, error }: ExistingFileFieldProps) => {
  if (files.isError) {
    return (
      <InlineAlert
        tone="danger"
        title={TRANSLATE_LABELS.existingFailed}
        action={
          <Button size="sm" onClick={() => void files.refetch()}>
            {TRANSLATE_LABELS.retry}
          </Button>
        }
      />
    )
  }
  const list = files.data ?? []
  if (files.isSuccess && list.length === 0) return <InlineAlert title={TRANSLATE_LABELS.existingEmpty} />

  const chosen = list.find((file) => file.id === fileId)
  return (
    <Select
      searchable
      label={TRANSLATE_LABELS.existingFile}
      placeholder={files.isPending ? TRANSLATE_LABELS.existingLoading : TRANSLATE_LABELS.existingPlaceholder}
      options={list.map((file) => ({ value: file.id, label: file.name, description: describe(file) }))}
      value={fileId === '' ? undefined : fileId}
      // The options come from the list, so the chosen id is always in it.
      onValueChange={(id) => onFileChange(list.find((candidate) => candidate.id === id) as PdfFile)}
      hint={chosen ? describe(chosen) : undefined}
      error={error}
      disabled={files.isPending}
    />
  )
}

export default ExistingFileField
