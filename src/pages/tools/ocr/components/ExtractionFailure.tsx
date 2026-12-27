import { Link } from '@tanstack/react-router'
import { RotateCcw, Settings } from 'lucide-react'
import Button from '../../../../shared/components/ui/Button'
import { buttonClasses } from '../../../../shared/components/ui/buttonClasses'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import type { TextExtraction } from '../../../../shared/models/api'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { taskDetails } from '../../../../shared/utils/errorDetails'
import { runFailureHelp } from '../../../../shared/utils/runs/runFailure'
import { EXTRACTION_COPY, OCR_COPY } from '../constants/ocrCopy'
import styles from '../ExtractionPage.module.css'
import { useCreateExtraction } from '../hooks/useCreateExtraction'

/** Why an extraction ended without its text, and the ways to start it again. */
const ExtractionFailure = ({ extraction }: { extraction: TextExtraction }) => {
  const again = useCreateExtraction()
  const { status, file_id: fileId, options, completed_pages: done, total_pages: total } = extraction
  if (status !== 'failed' && status !== 'canceled') return null
  const help = status === 'failed' ? runFailureHelp(extraction) : null

  return (
    <>
      <InlineAlert
        className={styles.failure}
        tone={help ? 'danger' : 'info'}
        details={taskDetails(extraction)}
        failedAction={OCR_COPY.submit}
        title={help?.message ?? EXTRACTION_COPY.canceled}
      >
        {total === null || done === 0 ? null : <p>{EXTRACTION_COPY.stoppedAt(done, total)}</p>}
        <div className={styles.failureActions}>
          <Button
            size="sm"
            variant="primary"
            leadingIcon={<RotateCcw />}
            loading={again.isPending}
            onClick={() => again.mutate({ fileId, options })}
          >
            {EXTRACTION_COPY.startAgain}
          </Button>
          <Link to="/tools/ocr" search={{ file: fileId }} className={buttonClasses({ size: 'sm' })}>
            {EXTRACTION_COPY.otherSettings}
          </Link>
          {help?.needsSettings ? (
            <Link to="/models" className={buttonClasses({ size: 'sm' })}>
              <Settings aria-hidden="true" size={16} />
              {EXTRACTION_COPY.openModels}
            </Link>
          ) : null}
        </div>
      </InlineAlert>
      {again.isError ? (
        <InlineAlert error={again.error} failedAction={OCR_COPY.submit} tone="danger" title={EXTRACTION_COPY.startAgainFailed}>
          {errorMessage(again.error)}
        </InlineAlert>
      ) : null}
    </>
  )
}

export default ExtractionFailure
