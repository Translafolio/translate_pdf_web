import AreaChart from '../../../shared/components/ui/AreaChart'
import BarChart from '../../../shared/components/ui/BarChart'
import type { Run } from '../../../shared/models/api'
import { formatCount } from '../../../shared/utils/format'
import { ACTIVITY_COPY } from '../constants/activityCopy'
import { HISTORY_DAYS } from '../hooks/useRunHistory'
import { lastDays, perDay, runPages } from '../utils/activityStats'
import styles from '../ActivityPage.module.css'

const BAR_DAYS = 14
const weekday = new Intl.DateTimeFormat('en', { weekday: 'short' })
const shortDate = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' })

export type ActivityChartsProps = { runs: Run[]; now: number }

/** Pages per day as bars and completed runs as an area line (image 10). */
const ActivityCharts = ({ runs, now }: ActivityChartsProps) => {
  const pages = perDay(runs, (run) => runPages(run).done)
  const completed = perDay(runs, () => 1)
  const today = lastDays(1, now)[0]?.key

  const bars = lastDays(BAR_DAYS, now).map(({ key, time }) => {
    const value = pages.get(key) ?? 0
    return { id: key, label: weekday.format(time), display: formatCount(value), value }
  })
  const area = lastDays(HISTORY_DAYS, now).map(({ key, time }) => {
    const value = completed.get(key) ?? 0
    return { id: key, label: shortDate.format(time), display: formatCount(value), value }
  })

  return (
    <div className={styles.charts}>
      <section className={styles.card} aria-labelledby="pages-per-day">
        <header className={styles.cardHeader}>
          <h2 id="pages-per-day">{ACTIVITY_COPY.pagesPerDay}</h2>
          <p className={styles.muted}>{ACTIVITY_COPY.pagesPerDayText}</p>
        </header>
        <BarChart
          caption={ACTIVITY_COPY.pagesPerDay}
          labelHeader={ACTIVITY_COPY.day}
          valueHeader={ACTIVITY_COPY.pagesValue}
          data={bars}
          highlightId={today}
        />
      </section>
      <section className={styles.card} aria-labelledby="completed-runs">
        <header className={styles.cardHeader}>
          <h2 id="completed-runs">{ACTIVITY_COPY.completedRuns}</h2>
          <p className={styles.muted}>{ACTIVITY_COPY.completedRunsText}</p>
        </header>
        <AreaChart
          caption={ACTIVITY_COPY.completedRuns}
          labelHeader={ACTIVITY_COPY.day}
          valueHeader={ACTIVITY_COPY.runsValue}
          data={area}
          highlightId={today}
        />
      </section>
    </div>
  )
}

export default ActivityCharts
