import { FolderCheck, FolderOpen, FolderX, SearchX, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import Button from '../../../shared/components/ui/Button'
import Card from '../../../shared/components/ui/Card'
import Dropzone from '../../../shared/components/ui/Dropzone'
import EmptyState from '../../../shared/components/ui/EmptyState'
import { DOCUMENTS_COPY } from '../constants/documentsCopy'

/** Why no documents show: none at all, none that match, or because of the open folder. */
export type EmptyReason = 'library' | 'filters' | 'folder' | 'unsorted' | 'missing-folder'

type FolderReason = Exclude<EmptyReason, 'library' | 'filters'>

const FOLDER_ICONS: Record<FolderReason, ReactNode> = {
  folder: <FolderOpen />,
  unsorted: <FolderCheck />,
  'missing-folder': <FolderX />,
}

export type DocumentsEmptyProps = {
  reason: EmptyReason
  onShowAll: () => void
  onClearFilters: () => void
  onFile: (file: File) => void
}

/** What the documents page says when there is nothing to list, with the next step. */
const DocumentsEmpty = ({ reason, onShowAll, onClearFilters, onFile }: DocumentsEmptyProps) => {
  if (reason === 'library') {
    return (
      <Card>
        <EmptyState icon={<Sparkles />} title={DOCUMENTS_COPY.emptyTitle} description={DOCUMENTS_COPY.emptyText} />
        <Dropzone
          title={DOCUMENTS_COPY.emptyDropTitle}
          accept="application/pdf,.pdf"
          onFiles={([file]) => {
            if (file) onFile(file)
          }}
        />
      </Card>
    )
  }
  if (reason === 'filters') {
    return (
      <Card>
        <EmptyState
          icon={<SearchX />}
          title={DOCUMENTS_COPY.noMatchTitle}
          description={DOCUMENTS_COPY.noMatchText}
          action={<Button onClick={onClearFilters}>{DOCUMENTS_COPY.clearFilters}</Button>}
        />
      </Card>
    )
  }
  return (
    <Card>
      <EmptyState
        icon={FOLDER_ICONS[reason]}
        {...DOCUMENTS_COPY.emptyFolders[reason]}
        action={<Button onClick={onShowAll}>{DOCUMENTS_COPY.showAll}</Button>}
      />
    </Card>
  )
}

export default DocumentsEmpty
