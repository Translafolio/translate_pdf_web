import { useState } from 'react'
import { useFilePages } from '../../hooks/useFiles'
import { TRANSLATE_LABELS } from '../../constants/translateLabels'
import type { PdfFile } from '../../models/api'
import { formatBytes, formatDate } from '../../utils/format'
import Button from '../ui/Button'
import InlineAlert from '../ui/InlineAlert'
import Select from '../ui/Select'

export type ExistingFileFieldProps = {
  selected: PdfFile | null
  onFileChange: (file: PdfFile) => void
  error?: string
}

const describe = (file: PdfFile) =>
  `${TRANSLATE_LABELS.pageSummary(file.page_count)} · ${formatBytes(file.size_bytes)} · ${formatDate(file.created_at)}`

/** A searchable list of the PDFs the account already has. */
const ExistingFileField = ({ selected, onFileChange, error }: ExistingFileFieldProps) => {
  const [query, setQuery] = useState('')
  const files = useFilePages({ q: query }, 20)
  const list = files.data?.pages.flatMap((page) => page.items) ?? []
  if (files.isError && query === '' && list.length === 0) {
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
  if (files.isSuccess && list.length === 0 && query === '' && !selected)
    return <InlineAlert title={TRANSLATE_LABELS.existingEmpty} />

  return (
    <Select
      searchable
      label={TRANSLATE_LABELS.existingFile}
      placeholder={files.isPending ? TRANSLATE_LABELS.existingLoading : TRANSLATE_LABELS.existingPlaceholder}
      options={list.map((file) => ({ value: file.id, label: file.name, description: describe(file) }))}
      value={selected?.id}
      selectedOption={
        selected ? { value: selected.id, label: selected.name, description: describe(selected) } : undefined
      }
      remote={{
        query,
        onQueryChange: setQuery,
        loading: files.isFetching,
        hasMore: files.hasNextPage,
        onLoadMore: () => void files.fetchNextPage(),
        error: files.isError ? TRANSLATE_LABELS.existingFailed : undefined,
        onRetry: () => void files.refetch(),
      }}
      // The options come from the list, so the chosen id is always in it.
      onValueChange={(id) => onFileChange(list.find((candidate) => candidate.id === id) as PdfFile)}
      hint={selected ? describe(selected) : undefined}
      error={error}
      disabled={files.isPending && query === ''}
    />
  )
}

export default ExistingFileField
