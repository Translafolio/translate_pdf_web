import type { ReactNode } from 'react'
import { DOCUMENT_LABELS } from '../../../shared/constants/documentLabels'
import type { PdfFile, Run } from '../../../shared/models/api'
import { formatBytes, formatCount, formatDateTime, formatRelativeTime } from '../../../shared/utils/format'
import { languagePair } from '../../../shared/utils/runs/documentStatus'
import { OVERVIEW_COPY } from '../constants/overviewCopy'
import styles from '../DocumentOverviewPage.module.css'

export type DocumentPropertiesProps = {
  file: PdfFile
  latest: Run | null
  now: number
  /** The folder's name, or null when the document is in none. */
  folder: ReactNode
}

const When = ({ iso, now }: { iso: string; now: number }) => (
  <time dateTime={iso} title={formatDateTime(iso)}>
    {formatRelativeTime(iso, now)}
  </time>
)

/** Notion-like properties of a document (image 3; PLAN.md §5.3). */
const DocumentProperties = ({ file, latest, now, folder }: DocumentPropertiesProps) => (
  <dl className={styles.properties} aria-label={OVERVIEW_COPY.properties}>
    <dt>{OVERVIEW_COPY.pages}</dt>
    <dd>{formatCount(file.page_count)}</dd>
    <dt>{DOCUMENT_LABELS.translatedPages}</dt>
    <dd>{DOCUMENT_LABELS.pagesOf(file.translated_pages, file.page_count)}</dd>
    <dt>{OVERVIEW_COPY.size}</dt>
    <dd>{formatBytes(file.size_bytes)}</dd>
    <dt>{OVERVIEW_COPY.uploaded}</dt>
    <dd>
      <When iso={file.created_at} now={now} />
    </dd>
    <dt>{OVERVIEW_COPY.languages}</dt>
    <dd>{latest ? languagePair(latest) : OVERVIEW_COPY.none}</dd>
    <dt>{OVERVIEW_COPY.lastRun}</dt>
    <dd>{latest ? <When iso={latest.created_at} now={now} /> : OVERVIEW_COPY.none}</dd>
    <dt>{OVERVIEW_COPY.folder}</dt>
    <dd>{folder}</dd>
  </dl>
)

export default DocumentProperties
