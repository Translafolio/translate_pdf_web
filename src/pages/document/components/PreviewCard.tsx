import { Link } from '@tanstack/react-router'
import { BookOpen } from 'lucide-react'
import PdfThumbnail from '../../../shared/components/documents/PdfThumbnail'
import { buttonClasses } from '../../../shared/components/ui/buttonClasses'
import type { PdfFile } from '../../../shared/models/api'
import { OVERVIEW_COPY } from '../constants/overviewCopy'
import styles from '../DocumentOverviewPage.module.css'

/** The first page and a way into the viewer (PLAN.md §5.3). */
const PreviewCard = ({ file }: { file: PdfFile }) => (
  <aside className={styles.previewCard} aria-label={OVERVIEW_COPY.preview}>
    <PdfThumbnail file={file} className={styles.previewThumbnail} />
    <Link
      to="/documents/$fileId/view"
      params={{ fileId: file.id }}
      className={buttonClasses({ variant: 'primary', size: 'sm' })}
    >
      <BookOpen aria-hidden="true" size={16} />
      {OVERVIEW_COPY.openViewer}
    </Link>
  </aside>
)

export default PreviewCard
