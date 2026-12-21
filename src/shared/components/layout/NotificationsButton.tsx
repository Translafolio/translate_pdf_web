import { Bell } from 'lucide-react'
import { useState } from 'react'
import { ACTIVITY_LABELS } from '../../constants/activityLabels'
import { SHELL_LABELS } from '../../constants/shellLabels'
import { useCurrentUser } from '../../hooks/useCurrentUser'
import { useRecentRuns } from '../../hooks/useRuns'
import { notificationsSeen } from '../../utils/storage/notificationsSeen'
import { finishedSince } from '../../utils/runs/runActivity'
import ActivityList from '../activity/ActivityList'
import IconButton from '../ui/IconButton'
import Popover from '../ui/Popover'
import styles from './AppShell.module.css'

const MAX_ITEMS = 8

/** Finished and failed runs; the dot marks those since the bell was last opened (PLAN.md §4.2). */
const NotificationsButton = () => {
  const { data: user } = useCurrentUser()
  const { runs } = useRecentRuns()
  const [open, setOpen] = useState(false)
  // Set when opened in this tab; until then, read from storage.
  const [seenAt, setSeenAt] = useState<number | null>(null)

  const lastSeen = seenAt ?? (user ? notificationsSeen.get(user.id) : Number.POSITIVE_INFINITY)
  const finished = finishedSince(runs, 0)
  const hasNew = finishedSince(finished, lastSeen).length > 0
  const label = hasNew ? `${SHELL_LABELS.notifications} · ${ACTIVITY_LABELS.notificationsNew}` : SHELL_LABELS.notifications

  const onOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next || !user) return
    const now = Date.now()
    notificationsSeen.set(user.id, now)
    setSeenAt(now)
  }

  return (
    <Popover
      label={SHELL_LABELS.notifications}
      align="end"
      open={open}
      onOpenChange={onOpenChange}
      trigger={<IconButton className={styles.bell} data-new={hasNew} label={label} icon={<Bell />} />}
    >
      <div className={styles.notifications}>
        <h2 className={styles.notificationsTitle}>
          {finished.length > 0 ? ACTIVITY_LABELS.notificationsTitle : ACTIVITY_LABELS.notificationsEmptyTitle}
        </h2>
        {finished.length > 0 ? (
          <ActivityList runs={finished.slice(0, MAX_ITEMS)} onNavigate={() => setOpen(false)} />
        ) : (
          <p className={styles.notificationsText}>{ACTIVITY_LABELS.notificationsEmptyText}</p>
        )}
      </div>
    </Popover>
  )
}

export default NotificationsButton
