import { useParams } from '@tanstack/react-router'
import InlineAlert from '../../shared/components/ui/InlineAlert'
import Skeleton from '../../shared/components/ui/Skeleton'
import { useCancelRun } from '../../shared/hooks/useCancelRun'
import { useDocumentDownloads } from '../../shared/hooks/useFileActions'
import { useFile } from '../../shared/hooks/useFiles'
import { useRun } from '../../shared/hooks/useRuns'
import { useLanguages } from '../../shared/hooks/useTranslateReferenceData'
import { isApiError } from '../../shared/utils/api/ApiError'
import RunContent from './components/RunContent'
import RunHeader from './components/RunHeader'
import RunProblem from './components/RunProblem'
import { RUN_COPY } from './constants/runCopy'
import styles from './RunPage.module.css'

const SKELETON_HEIGHTS = [180, 240, 200]

/** One run: its steps, options, models, times and history, with retry and cancel. */
const RunPage = () => {
  const { fileId, runId } = useParams({ from: '/app/documents/$fileId/runs/$runId' })
  const file = useFile(fileId)
  const { run: found, isPending, error, refetch } = useRun(runId)
  const languages = useLanguages()
  const downloads = useDocumentDownloads()
  const { cancel, error: cancelError } = useCancelRun(() => void refetch())

  // A run of another document means the link is wrong.
  const run = found?.file_id === fileId ? found : null
  const failure = error && !(isApiError(error) && (error.status === 404 || error.status === 422)) ? error : null
  const nameOf = (code: string) => languages.data?.find((language) => language.code === code)?.name ?? code
  const title = run
    ? RUN_COPY.title(nameOf(run.options.source_language), nameOf(run.options.target_language))
    : RUN_COPY.fallbackTitle

  return (
    <div className={styles.page}>
      <RunHeader
        fileId={fileId}
        file={file.data ?? null}
        run={run}
        title={title}
        onDownload={(target, translated) => void downloads.translation(target, translated)}
        onCancel={(target) => void cancel(target)}
      />
      {downloads.error ? (
        <InlineAlert tone="danger" title={RUN_COPY.downloadFailed}>
          {downloads.error}
        </InlineAlert>
      ) : null}
      {cancelError ? <InlineAlert tone="danger" title={cancelError} /> : null}
      {run ? <RunContent key={run.id} run={run} file={file.data ?? null} /> : null}
      {!run && isPending
        ? SKELETON_HEIGHTS.map((height) => <Skeleton key={height} height={height} radius="var(--radius-lg)" />)
        : null}
      {!run && !isPending ? <RunProblem error={failure} onRetry={() => void refetch()} /> : null}
    </div>
  )
}

export default RunPage
