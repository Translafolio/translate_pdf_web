import { Ellipsis, FileText } from 'lucide-react'
import Chip, { type StatusTone } from '../../../shared/components/ui/Chip'
import IconButton from '../../../shared/components/ui/IconButton'
import Table, { type TableColumn } from '../../../shared/components/ui/Table'
import { DOCUMENTS, type SampleDocument } from '../models/kitSamples'
import styles from '../KitPage.module.css'
import KitSection from './KitSection'

const STATUS_CHIP: Record<SampleDocument['status'], { tone: StatusTone; label: string }> = {
  original: { tone: 'neutral', label: 'Original' },
  queued: { tone: 'warning', label: 'Queued' },
  translating: { tone: 'info', label: 'Translating 45%' },
  translated: { tone: 'success', label: 'Translated' },
  failed: { tone: 'danger', label: 'Failed' },
}

const COLUMNS: TableColumn<SampleDocument>[] = [
  {
    id: 'name',
    header: 'Name',
    primary: true,
    cell: (document) => (
      <span className={styles.documentName}>
        <FileText size={16} aria-hidden="true" />
        {document.name}
      </span>
    ),
  },
  { id: 'pages', header: 'Pages', align: 'end', cell: (document) => document.pages },
  { id: 'size', header: 'Size', align: 'end', cell: (document) => document.size },
  { id: 'uploaded', header: 'Uploaded', cell: (document) => document.uploaded },
  {
    id: 'status',
    header: 'Status',
    cell: (document) => (
      <Chip tone={STATUS_CHIP[document.status].tone} dot size="sm">
        {STATUS_CHIP[document.status].label}
      </Chip>
    ),
  },
  {
    id: 'actions',
    header: 'Actions',
    hideHeader: true,
    actions: true,
    align: 'end',
    cell: (document) => (
      <IconButton variant="ghost" size="sm" label={`Actions for ${document.name}`} icon={<Ellipsis />} />
    ),
  },
]

const TableSection = () => (
  <KitSection title="All documents" wide>
    <Table caption="All documents" columns={COLUMNS} rows={DOCUMENTS} getRowKey={(document) => document.id} />
  </KitSection>
)

export default TableSection
