import PagedList from '../../../shared/components/ui/PagedList'
import { History } from 'lucide-react'
import { useNavigate } from '@tanstack/react-router'
import type { RunStatusFilter } from '../../../app/searchParams'
import Button from '../../../shared/components/ui/Button'
import EmptyState from '../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Skeleton from '../../../shared/components/ui/Skeleton'
import type { Run } from '../../../shared/models/api'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { ACTIVITY_COPY } from '../constants/activityCopy'
import type { useRunHistory } from '../hooks/useRunHistory'
import { filterRuns } from '../utils/activityStats'
import styles from '../ActivityPage.styles'
import TasksTable from './TasksTable'

export type TasksSectionProps = {
  history: ReturnType<typeof useRunHistory>
  status: RunStatusFilter | undefined
  now: number
}

/** The tasks table with its loading, error and empty states. */
const TasksSection = ({ history, status, now }: TasksSectionProps) => {
  const navigate = useNavigate({ from: '/activity' })
  if (history.isPending) return <Skeleton height={240} radius="var(--chakra-radii-lg)" />
  if (history.error) {
    return (
      <InlineAlert
        error={history.error}
        tone="danger"
        title={ACTIVITY_COPY.failed}
        action={
          <Button size="sm" onClick={history.refetch}>
            {ACTIVITY_COPY.retry}
          </Button>
        }
      >
        {errorMessage(history.error)}
      </InlineAlert>
    )
  }
  const all = history.runs as Run[]
  const runs = filterRuns(all, status)
  if (all.length === 0) {
    return <EmptyState icon={<History />} title={ACTIVITY_COPY.empty} description={ACTIVITY_COPY.emptyText} />
  }
  if (runs.length === 0) {
    return (
      <EmptyState
        icon={<History />}
        title={ACTIVITY_COPY.emptyFiltered}
        description={ACTIVITY_COPY.emptyFilteredText}
        action={<Button onClick={() => void navigate({ search: {}, replace: true })}>{ACTIVITY_COPY.showAll}</Button>}
      />
    )
  }
  return (
    <>
      {history.complete ? null : <p className={styles.muted}>{ACTIVITY_COPY.partial(all.length)}</p>}
      <PagedList items={runs} key={status} label="Tasks">
        {(visible) => <TasksTable runs={visible} now={now} onCanceled={history.refetch} />}
      </PagedList>
    </>
  )
}

export default TasksSection
