import { Link } from '@tanstack/react-router'
import { FileQuestion } from 'lucide-react'
import Button from '../../../../shared/components/ui/Button'
import { buttonClasses } from '../../../../shared/components/ui/buttonClasses'
import EmptyState from '../../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../../shared/components/ui/InlineAlert'
import { isApiError } from '../../../../shared/utils/api/ApiError'
import { errorMessage } from '../../../../shared/utils/api/errorMessage'
import { EXTRACTION_COPY } from '../constants/ocrCopy'

/** The API answers 422 when the ID in the link isn't valid. */
const isMissing = (error: Error) => isApiError(error) && (error.status === 404 || error.status === 422)

export type ExtractionProblemProps = { error: Error; onRetry: () => void }

/** An extraction that doesn't exist, or that failed to load with a way to retry. */
const ExtractionProblem = ({ error, onRetry }: ExtractionProblemProps) => {
  if (isMissing(error)) {
    return (
      <EmptyState
        icon={<FileQuestion />}
        title={EXTRACTION_COPY.notFoundTitle}
        description={EXTRACTION_COPY.notFoundText}
        action={
          <Link to="/tools/ocr" className={buttonClasses({ variant: 'primary' })}>
            {EXTRACTION_COPY.backToOcr}
          </Link>
        }
      />
    )
  }
  return (
    <InlineAlert
      error={error}
      tone="danger"
      title={EXTRACTION_COPY.loadFailed}
      action={
        <Button size="sm" onClick={onRetry}>
          {EXTRACTION_COPY.retry}
        </Button>
      }
    >
      {errorMessage(error)}
    </InlineAlert>
  )
}

export default ExtractionProblem
