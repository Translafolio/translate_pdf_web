import PagedList from '../../../shared/components/ui/PagedList'
import { Link } from '@tanstack/react-router'
import { Clock3 } from 'lucide-react'
import type { DashboardPeriod } from '../../../app/searchParams'
import ActivityList from '../../../shared/components/activity/ActivityList'
import Button from '../../../shared/components/ui/Button'
import EmptyState from '../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Panel from '../../../shared/components/ui/Panel'
import Skeleton from '../../../shared/components/ui/Skeleton'
import { useNow } from '../../../shared/hooks/useNow'
import { useRecentRuns } from '../../../shared/hooks/useRuns'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { DASHBOARD_COPY } from '../constants/dashboardCopy'
import styles from '../DashboardPage.styles'
import { runsInPeriod } from '../utils/activity'

const MAX_ITEMS = 6
const SKELETON_ITEMS = 3
const SKELETON_HEIGHT = 64

type FeedBodyProps = { period: DashboardPeriod }

const FeedBody = ({ period }: FeedBodyProps) => {
  const recent = useRecentRuns()
  const now = useNow()

  if (recent.isPending) {
    return (
      <div className={styles.skeletonStack} aria-busy="true">
        {Array.from({ length: SKELETON_ITEMS }, (_, item) => (
          <Skeleton key={item} height={SKELETON_HEIGHT} radius="8px" />
        ))}
      </div>
    )
  }
  if (recent.error) {
    return (
      <InlineAlert
        error={recent.error}
        tone="danger"
        title={DASHBOARD_COPY.activityFailed}
        action={<Button onClick={recent.refetch}>{DASHBOARD_COPY.retry}</Button>}
      >
        {errorMessage(recent.error)}
      </InlineAlert>
    )
  }
  const runs = runsInPeriod(recent.runs, period, now)
  if (runs.length === 0) {
    return (
      <EmptyState
        icon={<Clock3 />}
        title={DASHBOARD_COPY.noActivityTitle}
        description={DASHBOARD_COPY.noActivityText}
      />
    )
  }
  return (
    <PagedList items={runs} size={MAX_ITEMS} label="Recent activity" key={period}>
      {(visible) => <ActivityList runs={visible} />}
    </PagedList>
  )
}

/** Recent run transitions in the chosen period, from `GET /runs` (PLAN.md §5.1). */
const ActivityFeed = ({ period }: FeedBodyProps) => (
  <Panel
    title={DASHBOARD_COPY.activity}
    actions={
      <Link to="/activity" className={styles.panelLink}>
        {DASHBOARD_COPY.viewAll}
      </Link>
    }
  >
    <FeedBody period={period} />
  </Panel>
)

export default ActivityFeed
