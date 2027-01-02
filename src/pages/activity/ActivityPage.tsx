import { History } from 'lucide-react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import type { RunStatusFilter } from '../../app/searchParams'
import ActivityList from '../../shared/components/activity/ActivityList'
import PageHeader from '../../shared/components/layout/PageHeader'
import EmptyState from '../../shared/components/ui/EmptyState'
import PagedList from '../../shared/components/ui/PagedList'
import SegmentedControl from '../../shared/components/ui/SegmentedControl'
import { useNow } from '../../shared/hooks/useNow'
import ActivityCharts from './components/ActivityCharts'
import TasksSection from './components/TasksSection'
import TokenUsageCard from './components/TokenUsageCard'
import { ACTIVITY_COPY } from './constants/activityCopy'
import { useRunHistory } from './hooks/useRunHistory'
import styles from './ActivityPage.styles'

type FilterValue = RunStatusFilter | 'all'

const FILTER_OPTIONS: { value: FilterValue; label: string }[] = [
  { value: 'all', label: ACTIVITY_COPY.filters.all },
  { value: 'running', label: ACTIVITY_COPY.filters.running },
  { value: 'failed', label: ACTIVITY_COPY.filters.failed },
]

/** Tasks with live progress, pages and runs over time, and token usage (PLAN.md §5.5). */
const ActivityPage = () => {
  const search = useSearch({ from: '/app/activity' })
  const navigate = useNavigate({ from: '/activity' })
  const history = useRunHistory()
  const now = useNow()
  const notifications = history.runs?.filter((run) => run.finished_at !== null) ?? []

  const setFilter = (value: FilterValue) =>
    void navigate({ search: value === 'all' ? {} : { status: value }, replace: true })

  return (
    <div className={styles.page}>
      <PageHeader title={ACTIVITY_COPY.title} description={ACTIVITY_COPY.description} />
      <section className={styles.section} aria-labelledby="tasks-title">
        <header className={styles.sectionHeader}>
          <h2 id="tasks-title">{ACTIVITY_COPY.tasks}</h2>
          <SegmentedControl
            label={ACTIVITY_COPY.filter}
            options={FILTER_OPTIONS}
            value={search.status ?? 'all'}
            onValueChange={setFilter}
          />
        </header>
        <TasksSection history={history} status={search.status} now={now} />
      </section>
      {history.runs ? (
        <section className={styles.section} aria-labelledby="notification-history-title">
          <header className={styles.sectionHeader}>
            <h2 id="notification-history-title">{ACTIVITY_COPY.notificationHistory}</h2>
          </header>
          {notifications.length > 0 ? (
            <PagedList items={notifications} label={ACTIVITY_COPY.notificationHistory}>
              {(visible) => <ActivityList runs={visible} />}
            </PagedList>
          ) : (
            <EmptyState icon={<History />} title={ACTIVITY_COPY.notificationHistoryEmpty} />
          )}
        </section>
      ) : null}
      {history.runs ? <ActivityCharts runs={history.runs} now={now} /> : null}
      <TokenUsageCard />
    </div>
  )
}

export default ActivityPage
