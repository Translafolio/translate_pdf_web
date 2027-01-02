import { Link } from '@tanstack/react-router'
import { FileQuestion } from 'lucide-react'
import Button from '../../../shared/components/ui/Button'
import { buttonClasses } from '../../../shared/components/ui/buttonClasses'
import EmptyState from '../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import { ApiError } from '../../../shared/utils/api/ApiError'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'
import styles from '../WorkspacePage.styles'

export type WorkspaceProblemProps = { error: Error; onRetry: () => void }

/** The document is missing, or failed to load. */
const WorkspaceProblem = ({ error, onRetry }: WorkspaceProblemProps) => {
  const notFound = error instanceof ApiError && error.status === 404
  return (
    <div className={styles.message}>
      {notFound ? (
        <EmptyState
          icon={<FileQuestion />}
          title={WORKSPACE_COPY.notFoundTitle}
          description={WORKSPACE_COPY.notFoundText}
          action={
            <Link to="/documents" className={buttonClasses({ variant: 'primary' })}>
              {WORKSPACE_COPY.backToDocuments}
            </Link>
          }
        />
      ) : (
        <InlineAlert
          error={error}
          tone="danger"
          title={WORKSPACE_COPY.loadFailed}
          action={
            <Button size="sm" onClick={onRetry}>
              {WORKSPACE_COPY.retry}
            </Button>
          }
        >
          {errorMessage(error)}
        </InlineAlert>
      )}
    </div>
  )
}

export default WorkspaceProblem
