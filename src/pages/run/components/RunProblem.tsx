import { Link } from '@tanstack/react-router'
import { FileQuestion } from 'lucide-react'
import Button from '../../../shared/components/ui/Button'
import { buttonClasses } from '../../../shared/components/ui/buttonClasses'
import EmptyState from '../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { RUN_COPY } from '../constants/runCopy'

export type RunProblemProps = {
  /** Null when the run doesn't exist. */
  error: Error | null
  onRetry: () => void
}

/** A missing run, or one that failed to load with a way to retry. */
const RunProblem = ({ error, onRetry }: RunProblemProps) => {
  if (error) {
    return (
      <InlineAlert
        error={error}
        tone="danger"
        title={RUN_COPY.loadFailed}
        action={<Button size="sm" onClick={onRetry}>{RUN_COPY.retry}</Button>}
      >
        {errorMessage(error)}
      </InlineAlert>
    )
  }
  return (
    <EmptyState
      icon={<FileQuestion />}
      title={RUN_COPY.notFoundTitle}
      description={RUN_COPY.notFoundText}
      action={
        <Link to="/documents" className={buttonClasses({ variant: 'primary' })}>
          {RUN_COPY.backToDocuments}
        </Link>
      }
    />
  )
}

export default RunProblem
