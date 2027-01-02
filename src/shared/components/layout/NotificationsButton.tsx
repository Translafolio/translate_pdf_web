import Button from '../ui/Button'
import PagedList from '../ui/PagedList'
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
import styles from './shellStyles'

const MAX_ITEMS = 8

/** Finished and failed runs; the dot marks those since the bell was last opened (PLAN.md §4.2). */
const NotificationsButton = () => {
  const { data: user } = useCurrentUser()
  const { runs } = useRecentRuns()
  const [open, setOpen] = useState(false)
  // Set when opened in this tab; until then, read from storage.
  const [seenAt, setSeenAt] = useState<number | null>(null)

  const lastSeen = seenAt ?? (user ? notificationsSeen.get(user.id) : Number.POSITIVE_INFINITY)
  const [cutoff, setCutoff] = useState<{ id: string; time: number } | null>(null)
  const clearedAt = user ? (cutoff?.id === user.id ? cutoff.time : notificationsSeen.get('cleared.' + user.id)) : 0
  const finished = finishedSince(runs, clearedAt)
  const clear = () => {
    const time = Math.max(...finished.map((run) => Date.parse(run.finished_at!)))
    notificationsSeen.set('cleared.' + user!.id, time)
    setCutoff({ id: user!.id, time })
  }
  const hasNew = finishedSince(finished, lastSeen).length > 0
  const label = hasNew
    ? `${SHELL_LABELS.notifications} · ${ACTIVITY_LABELS.notificationsNew}`
    : SHELL_LABELS.notifications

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
          <>
            {user && (
              <Button size="sm" variant="ghost" onClick={clear}>
                Clear all
              </Button>
            )}
            <PagedList label="Notifications" items={finished} size={MAX_ITEMS}>
              {(items) => <ActivityList runs={items} onNavigate={() => setOpen(false)} />}
            </PagedList>
          </>
        ) : (
          <p className={styles.notificationsText}>{ACTIVITY_LABELS.notificationsEmptyText}</p>
        )}
      </div>
    </Popover>
  )
}

export default NotificationsButton
