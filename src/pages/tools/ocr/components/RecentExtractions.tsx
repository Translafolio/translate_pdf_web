import { Link } from '@tanstack/react-router'
import { ScanText } from 'lucide-react'
import StatusChip from '../../../../shared/components/documents/StatusChip'
import Button from '../../../../shared/components/ui/Button'
import EmptyState from '../../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import Panel from '../../../../shared/components/ui/Panel'
import Skeleton from '../../../../shared/components/ui/Skeleton'
import { useFileNames } from '../../../../shared/hooks/useFiles'
import { useNow } from '../../../../shared/hooks/useNow'
import type { TextExtraction } from '../../../../shared/models/api'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { formatDateTime, formatRelativeTime } from '../../../../shared/utils/format'
import { OCR_COPY } from '../constants/ocrCopy'
import { useRecentExtractions } from '../hooks/useRecentExtractions'
import styles from '../OcrPage.styles'
import { extractionStatus } from '../utils/extractionStatus'

const SKELETON_ROWS = 3
const SKELETON_HEIGHT = 68

const pagesText = ({ status, completed_pages, total_pages, options }: TextExtraction) => {
  const total = total_pages ?? options.pages?.length ?? null
  if (total === null) return null
  return status === 'completed' ? OCR_COPY.pages(total) : OCR_COPY.pagesOf(completed_pages, total)
}

type RowProps = { extraction: TextExtraction; name: string; now: number }

const ExtractionRow = ({ extraction, name, now }: RowProps) => {
  const pages = pagesText(extraction)
  return (
    <li className={styles.recentRow}>
      <span className={styles.recentText}>
        <Link
          to="/tools/ocr/$extractionId"
          params={{ extractionId: extraction.id }}
          className={styles.recentLink}
          title={name}
        >
          {name}
        </Link>
        <span className={styles.muted}>
          {pages === null ? null : `${pages} · `}
          <time dateTime={extraction.created_at} title={formatDateTime(extraction.created_at)}>
            {formatRelativeTime(extraction.created_at, now)}
          </time>
        </span>
      </span>
      <StatusChip status={extractionStatus(extraction)} />
    </li>
  )
}

const RecentList = () => {
  const recent = useRecentExtractions()
  const now = useNow()
  const extractions = recent.data?.pages.flatMap((page) => page.items) ?? []
  const names = useFileNames(extractions.map((extraction) => extraction.file_id))

  if (recent.isPending) {
    return (
      <div className={styles.recentList} aria-busy="true">
        {Array.from({ length: SKELETON_ROWS }, (_, row) => (
          <Skeleton key={row} height={SKELETON_HEIGHT} radius="var(--chakra-radii-md)" />
        ))}
      </div>
    )
  }
  if (!recent.data) {
    return (
      <InlineAlert
        error={recent.error}
        tone="danger"
        title={OCR_COPY.recentFailed}
        action={
          <Button size="sm" onClick={() => void recent.refetch()}>
            {OCR_COPY.retry}
          </Button>
        }
      >
        {errorMessage(recent.error)}
      </InlineAlert>
    )
  }
  if (extractions.length === 0) {
    return <EmptyState icon={<ScanText />} title={OCR_COPY.recentEmpty} description={OCR_COPY.recentEmptyText} />
  }
  return (
    <>
      <ul className={styles.recentList}>
        {extractions.map((extraction) => (
          <ExtractionRow
            key={extraction.id}
            extraction={extraction}
            name={names.get(extraction.file_id) ?? OCR_COPY.unknownFile}
            now={now}
          />
        ))}
      </ul>
      {recent.hasNextPage ? (
        <Button size="sm" loading={recent.isFetchingNextPage} onClick={() => void recent.fetchNextPage()}>
          {OCR_COPY.showMore}
        </Button>
      ) : null}
    </>
  )
}

/** The account's extractions, newest first, each with its status and a link to its text. */
const RecentExtractions = () => (
  <Panel title={OCR_COPY.recent}>
    <RecentList />
  </Panel>
)

export default RecentExtractions
