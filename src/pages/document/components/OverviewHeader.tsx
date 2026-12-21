import { Link } from '@tanstack/react-router'
import { Languages } from 'lucide-react'
import DocumentActionsMenu from '../../../shared/components/documents/DocumentActionsMenu'
import DocumentStatusChip from '../../../shared/components/documents/DocumentStatusChip'
import Button from '../../../shared/components/ui/Button'
import type { PdfFile, Run } from '../../../shared/models/api'
import type { Folder } from '../../../shared/models/folders'
import { useTranslateDialog } from '../../../shared/stores/useTranslateDialog'
import { OVERVIEW_COPY } from '../constants/overviewCopy'
import styles from '../DocumentOverviewPage.module.css'

export type OverviewHeaderProps = {
  /** The file, or null while it loads or when it could not be found. */
  file: PdfFile | null
  title: string
  /** The local folder holding the document, shown in the breadcrumb. */
  folder: Folder | null
  latest: Run | null
  onDownloadOriginal: (file: PdfFile) => void
  onDownloadTranslation: (file: PdfFile, run: Run) => void
  onDelete: (file: PdfFile) => void
}

/** Home / Documents (or the folder) / name, then the title with its status and actions (image 3). */
const OverviewHeader = ({
  file,
  title,
  folder,
  latest,
  onDownloadOriginal,
  onDownloadTranslation,
  onDelete,
}: OverviewHeaderProps) => {
  const showTranslate = useTranslateDialog((state) => state.show)

  return (
    <header>
      <nav className={styles.breadcrumb} aria-label={OVERVIEW_COPY.breadcrumb}>
        <ol>
          <li>
            <Link to="/">{OVERVIEW_COPY.home}</Link>
          </li>
          <li>
            {folder ? (
              <Link to="/documents" search={{ folder: folder.id }}>
                {folder.name}
              </Link>
            ) : (
              <Link to="/documents">{OVERVIEW_COPY.documents}</Link>
            )}
          </li>
          <li>
            <span aria-current="page">{title}</span>
          </li>
        </ol>
      </nav>
      <div className={styles.titleRow}>
        <h1 className={styles.title}>{title}</h1>
        {file ? <DocumentStatusChip run={latest} /> : null}
        {file ? (
          <div className={styles.titleActions}>
            <Button leadingIcon={<Languages />} onClick={() => showTranslate({ kind: 'stored', file })}>
              {OVERVIEW_COPY.translate}
            </Button>
            <DocumentActionsMenu
              file={file}
              run={latest}
              onDownloadOriginal={onDownloadOriginal}
              onDownloadTranslation={onDownloadTranslation}
              onDelete={onDelete}
            />
          </div>
        ) : null}
      </div>
    </header>
  )
}

export default OverviewHeader
