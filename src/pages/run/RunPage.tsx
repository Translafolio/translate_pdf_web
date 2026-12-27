import { useParams } from '@tanstack/react-router'
import InlineAlert from '../../shared/components/ui/InlineAlert'
import { RUN_LABELS } from '../../shared/constants/runLabels'
import { useCancelRun } from '../../shared/hooks/useCancelRun'
import { useDocumentDownloads } from '../../shared/hooks/useFileActions'
import { useFile } from '../../shared/hooks/useFiles'
import { useRun } from '../../shared/hooks/useRuns'
import { useLanguages } from '../../shared/hooks/useTranslateReferenceData'
import RunBody from './components/RunBody'
import RunHeader from './components/RunHeader'
import { RUN_COPY } from './constants/runCopy'
import styles from './RunPage.module.css'

/** One run: its steps, options, models, times and history, with retry and cancel. */
const RunPage = () => {
  const { fileId, runId } = useParams({ from: '/app/documents/$fileId/runs/$runId' })
  const file = useFile(fileId)
  const { run: found, isPending, error, refetch } = useRun(runId)
  const languages = useLanguages()
  const downloads = useDocumentDownloads()
  const { cancel, error: cancelError, details: cancelDetails } = useCancelRun(() => void refetch())

  // A run of another document means the link is wrong.
  const run = found?.file_id === fileId ? found : null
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
        <InlineAlert details={downloads.details} tone="danger" title={RUN_COPY.downloadFailed}>
          {downloads.error}
        </InlineAlert>
      ) : null}
      {cancelError ? <InlineAlert tone="danger" failedAction={RUN_LABELS.cancelTranslation} title={cancelError} details={cancelDetails} /> : null}
      <RunBody run={run} file={file.data ?? null} pending={isPending} error={error} onRetry={() => void refetch()} />
    </div>
  )
}

export default RunPage
