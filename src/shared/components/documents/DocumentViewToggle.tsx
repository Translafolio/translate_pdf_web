import { LayoutGrid, List } from 'lucide-react'
import type { LibraryView } from '../../../app/searchParams'
import SegmentedControl from '../ui/SegmentedControl'

const OPTIONS = [
  { value: 'list' as const, label: 'List', icon: <List /> },
  { value: 'mosaic' as const, label: 'Mosaic', icon: <LayoutGrid /> },
]

export type DocumentViewToggleProps = {
  value: LibraryView
  onChange: (view: LibraryView) => void
}

/** Switches the library between rows and a thumbnail mosaic. */
const DocumentViewToggle = ({ value, onChange }: DocumentViewToggleProps) => (
  <SegmentedControl label="Document view" options={OPTIONS} value={value} onValueChange={onChange} />
)

export default DocumentViewToggle
