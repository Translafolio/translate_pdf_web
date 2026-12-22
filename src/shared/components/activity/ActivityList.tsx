import { Link } from '@tanstack/react-router'
import { CircleAlert, CircleCheck, CircleSlash, LoaderCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { ACTIVITY_LABELS } from '../../constants/activityLabels'
import { useFileNames } from '../../hooks/useFiles'
import { useNow } from '../../hooks/useNow'
import type { Run } from '../../models/api'
import { formatDateTime, formatRelativeTime } from '../../utils/format'
import { runActivity, type ActivityTone } from '../../utils/runs/runActivity'
import styles from './activity.module.css'

export type ActivityListProps = {
  runs: Run[]
  /** Called after following a link, such as to close a popover. */
  onNavigate?: () => void
}

const TONE_ICON: Record<ActivityTone, ReactNode> = {
  success: <CircleCheck />,
  danger: <CircleAlert />,
  info: <LoaderCircle />,
  neutral: <CircleSlash />,
}

/** Recent run transitions, newest first (PLAN.md §5.1). */
const ActivityList = ({ runs, onNavigate }: ActivityListProps) => {
  const fileNames = useFileNames(runs.map((run) => run.file_id))
  const now = useNow()
  return (
    <ol className={styles.list}>
      {runs.map((run) => {
        const activity = runActivity(run)
        const name = fileNames.get(run.file_id)
        return (
          <li key={run.id} className={styles.item}>
            <span className={styles.icon} data-tone={activity.tone} aria-hidden="true">
              {TONE_ICON[activity.tone]}
            </span>
            <span className={styles.text}>
              {name ? (
                <Link
                  to="/documents/$fileId"
                  params={{ fileId: run.file_id }}
                  className={styles.name}
                  onClick={onNavigate}
                >
                  {name}
                </Link>
              ) : (
                <span className={styles.name}>{ACTIVITY_LABELS.unknownFile}</span>
              )}
              {name ? (
                <Link
                  to="/documents/$fileId/runs/$runId"
                  params={{ fileId: run.file_id, runId: run.id }}
                  className={styles.summary}
                  onClick={onNavigate}
                >
                  {activity.summary}
                </Link>
              ) : (
                <span className={styles.summary}>{activity.summary}</span>
              )}
              <time className={styles.time} dateTime={activity.at} title={formatDateTime(activity.at)}>
                {formatRelativeTime(activity.at, now)}
              </time>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export default ActivityList
