import { X } from 'lucide-react'
import type { DocumentsSearch } from '../../../app/searchParams'
import DocumentViewToggle from '../../../shared/components/documents/DocumentViewToggle'
import Button from '../../../shared/components/ui/Button'
import SegmentedControl from '../../../shared/components/ui/SegmentedControl'
import { DOCUMENTS_COPY, STATUS_OPTIONS, type StatusOption } from '../constants/documentsCopy'
import styles from '../DocumentsPage.styles'

export type DocumentsToolbarProps = {
  search: DocumentsSearch
  countLabel: string | null
  onChange: (search: DocumentsSearch) => void
}

/** The status filter and the active search, both kept in the URL. */
const DocumentsToolbar = ({ search, countLabel, onChange }: DocumentsToolbarProps) => (
  <div className={styles.toolbar}>
    <SegmentedControl<StatusOption>
      label={DOCUMENTS_COPY.statusFilter}
      options={STATUS_OPTIONS}
      value={search.status ?? 'all'}
      onValueChange={(value) => onChange({ ...search, status: value === 'all' ? undefined : value })}
    />
    <DocumentViewToggle
      value={search.view ?? 'list'}
      onChange={(view) => onChange({ ...search, view: view === 'list' ? undefined : view })}
    />
    {search.q ? (
      <span className={styles.query}>
        {DOCUMENTS_COPY.resultsFor(search.q)}
        <Button size="sm" variant="ghost" leadingIcon={<X />} onClick={() => onChange({ ...search, q: undefined })}>
          {DOCUMENTS_COPY.clearSearch}
        </Button>
      </span>
    ) : null}
    {countLabel ? (
      <span className={styles.count} role="status">
        {countLabel}
      </span>
    ) : null}
  </div>
)

export default DocumentsToolbar
