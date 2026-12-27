import { useNavigate, useParams } from '@tanstack/react-router'
import { useState } from 'react'
import DeleteFileDialog from '../../shared/components/documents/DeleteFileDialog'
import InlineAlert from '../../shared/components/ui/InlineAlert'
import { useDocumentDownloads } from '../../shared/hooks/useFileActions'
import { useFile } from '../../shared/hooks/useFiles'
import { useFolders } from '../../shared/hooks/useFolders'
import { useNow } from '../../shared/hooks/useNow'
import { useLiveFileRuns } from '../../shared/hooks/useRuns'
import type { PdfFile } from '../../shared/models/api'
import { ApiError } from '../../shared/utils/api/ApiError'
import OverviewContent from './components/OverviewContent'
import OverviewHeader from './components/OverviewHeader'
import OverviewProblem from './components/OverviewProblem'
import OverviewSkeleton from './components/OverviewSkeleton'
import { OVERVIEW_COPY } from './constants/overviewCopy'
import styles from './DocumentOverviewPage.module.css'

const isNotFound = (error: unknown) => error instanceof ApiError && error.status === 404

/** A document's properties, runs and editable translated text (PLAN.md §5.3). */
const DocumentOverviewPage = () => {
  const { fileId } = useParams({ from: '/app/documents/$fileId' })
  const navigate = useNavigate()
  const fileQuery = useFile(fileId)
  const runsQuery = useLiveFileRuns(fileId)
  const downloads = useDocumentDownloads()
  const now = useNow()
  const [deleting, setDeleting] = useState<PdfFile | null>(null)
  const { folders } = useFolders()

  const file = fileQuery.data ?? null
  const folder = folders.find((candidate) => candidate.id === file?.folder_id) ?? null
  const latest = runsQuery.runs?.[0] ?? file?.latest_run ?? null
  const notFound = isNotFound(fileQuery.error)
  const fallbackTitle = notFound ? OVERVIEW_COPY.notFoundTitle : OVERVIEW_COPY.fallbackTitle

  return (
    <div className={styles.page}>
      <OverviewHeader
        file={file}
        title={file?.name ?? fallbackTitle}
        folder={folder}
        latest={latest}
        onDownloadOriginal={(target) => void downloads.original(target)}
        onDownloadTranslation={(target, run) => void downloads.translation(target, run)}
        onDelete={setDeleting}
      />
      {downloads.error ? (
        <InlineAlert details={downloads.details} tone="danger" title={OVERVIEW_COPY.download}>
          {downloads.error}
        </InlineAlert>
      ) : null}
      {fileQuery.isPending ? <OverviewSkeleton /> : null}
      {fileQuery.error ? (
        <OverviewProblem error={fileQuery.error} notFound={notFound} onRetry={() => void fileQuery.refetch()} />
      ) : null}
      {file ? (
        <OverviewContent
          file={file}
          folder={folder}
          runs={runsQuery.runs}
          latest={latest}
          runsPending={runsQuery.isPending}
          runsError={runsQuery.error}
          onReloadRuns={() => void runsQuery.refetch()}
          now={now}
        />
      ) : null}
      <DeleteFileDialog
        file={deleting}
        onClose={() => setDeleting(null)}
        onDeleted={() => void navigate({ to: '/documents', replace: true })}
      />
    </div>
  )
}

export default DocumentOverviewPage
