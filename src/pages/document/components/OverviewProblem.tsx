import { Link } from '@tanstack/react-router'
import { FileQuestion } from 'lucide-react'
import Button from '../../../shared/components/ui/Button'
import { buttonClasses } from '../../../shared/components/ui/buttonClasses'
import EmptyState from '../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { OVERVIEW_COPY } from '../constants/overviewCopy'

export type OverviewProblemProps = { error: Error; notFound: boolean; onRetry: () => void }

/** A missing document, or one that failed to load with a way to retry. */
const OverviewProblem = ({ error, notFound, onRetry }: OverviewProblemProps) => {
  if (notFound) {
    return (
      <EmptyState
        icon={<FileQuestion />}
        title={OVERVIEW_COPY.notFoundTitle}
        description={OVERVIEW_COPY.notFoundText}
        action={
          <Link to="/documents" className={buttonClasses({ variant: 'primary' })}>
            {OVERVIEW_COPY.backToDocuments}
          </Link>
        }
      />
    )
  }
  return (
    <InlineAlert
      error={error}
      tone="danger"
      title={OVERVIEW_COPY.loadFailed}
      action={<Button size="sm" onClick={onRetry}>{OVERVIEW_COPY.retry}</Button>}
    >
      {errorMessage(error)}
    </InlineAlert>
  )
}

export default OverviewProblem
