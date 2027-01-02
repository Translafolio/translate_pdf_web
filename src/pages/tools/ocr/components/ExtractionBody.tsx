import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import Skeleton from '../../../../shared/components/ui/Skeleton'
import { useFile } from '../../../../shared/hooks/useFiles'
import type { TextExtraction } from '../../../../shared/models/api'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { EXTRACTION_COPY } from '../constants/ocrCopy'
import styles from '../ExtractionPage.styles'
import { useCancelExtraction } from '../hooks/useCancelExtraction'
import { useExtraction } from '../hooks/useExtraction'
import { isExtractionSettled } from '../utils/extractionEvents'
import ExtractedText from './ExtractedText'
import ExtractionDetails from './ExtractionDetails'
import ExtractionFailure from './ExtractionFailure'
import ExtractionHeader from './ExtractionHeader'
import ExtractionProblem from './ExtractionProblem'
import ExtractionProgress from './ExtractionProgress'

const SKELETON_HEIGHTS = [120, 240]

/** Announced only when it changes, so never for each page. */
const ANNOUNCEMENTS: Partial<Record<TextExtraction['status'], string>> = {
  queued: EXTRACTION_COPY.waiting,
  running: EXTRACTION_COPY.reading,
  completed: EXTRACTION_COPY.ready,
}

type LoadedExtractionProps = { extraction: TextExtraction }

const LoadedExtraction = ({ extraction }: LoadedExtractionProps) => {
  const file = useFile(extraction.file_id)
  const cancel = useCancelExtraction(extraction.id)
  const unfinished = !isExtractionSettled(extraction)
  return (
    <>
      <ExtractionHeader
        extraction={extraction}
        file={file.data ?? null}
        canceling={unfinished && (cancel.isPending || cancel.isSuccess)}
        onCancel={() => cancel.mutate()}
      />
      <p role="status" className="visually-hidden">
        {ANNOUNCEMENTS[extraction.status]}
      </p>
      {cancel.isError && unfinished ? (
        <InlineAlert error={cancel.error} failedAction={EXTRACTION_COPY.cancelExtraction} tone="danger" title={EXTRACTION_COPY.cancelFailed}>
          {errorMessage(cancel.error)}
        </InlineAlert>
      ) : null}
      <ExtractionFailure extraction={extraction} />
      <div className={styles.layout}>
        <ExtractionDetails extraction={extraction} pageCount={file.data?.page_count ?? null} />
        {unfinished ? <ExtractionProgress extraction={extraction} /> : null}
        {extraction.status === 'completed' ? (
          <ExtractedText extraction={extraction} documentName={file.data?.name ?? EXTRACTION_COPY.fallbackTitle} />
        ) : null}
      </div>
    </>
  )
}

/** The extraction, or why it isn't here. */
const ExtractionBody = ({ extractionId }: { extractionId: string }) => {
  const { data, isPending, error, refetch } = useExtraction(extractionId)
  return (
    <div className={styles.page}>
      {data ? <LoadedExtraction extraction={data} /> : null}
      {isPending
        ? SKELETON_HEIGHTS.map((height) => <Skeleton key={height} height={height} radius="var(--chakra-radii-lg)" />)
        : null}
      {!data && error ? <ExtractionProblem error={error} onRetry={() => void refetch()} /> : null}
    </div>
  )
}

export default ExtractionBody
