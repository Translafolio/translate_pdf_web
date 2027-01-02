import PagedList from '../../../shared/components/ui/PagedList'
import type { UseQueryResult } from '@tanstack/react-query'
import { useState } from 'react'
import Button from '../../../shared/components/ui/Button'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import Panel from '../../../shared/components/ui/Panel'
import Skeleton from '../../../shared/components/ui/Skeleton'
import Switch from '../../../shared/components/ui/Switch'
import type { RunEvent } from '../../../shared/models/api'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { formatDateTime } from '../../../shared/utils/format'
import { RUN_COPY } from '../constants/runCopy'
import styles from '../RunPage.styles'
import { runTimeline } from '../utils/runTimeline'

const SKELETON_HEIGHT = 160
const clockFormat = new Intl.DateTimeFormat('en', { timeStyle: 'medium' })

type TimelineProps = { events: RunEvent[]; showPages: boolean }

const Timeline = ({ events, showPages }: TimelineProps) => {
  const items = runTimeline(events).filter((item) => showPages || !item.isPage)
  if (items.length === 0) return <p className={styles.muted}>{RUN_COPY.historyEmpty}</p>
  return (
    <PagedList items={items} label="Run events" size={20}>
      {(visible) => (
        <ol className={styles.timeline}>
          {visible.map((item) => (
            <li
              key={item.id}
              className={styles.timelineItem}
              data-tone={item.tone}
              data-page={item.isPage || undefined}
            >
              <span className={styles.timelineLabel}>{item.label}</span>
              {item.detail ? <span className={styles.muted}>{item.detail}</span> : null}
              <time className={styles.timelineTime} dateTime={item.at} title={formatDateTime(item.at)}>
                {clockFormat.format(new Date(item.at))}
              </time>
            </li>
          ))}
        </ol>
      )}
    </PagedList>
  )
}

/** What happened in the run, step by step, or page by page when asked. */
const RunHistory = ({ events }: { events: UseQueryResult<RunEvent[]> }) => {
  const [showPages, setShowPages] = useState(false)
  return (
    <Panel
      title={RUN_COPY.history}
      actions={<Switch label={RUN_COPY.showPages} checked={showPages} onCheckedChange={setShowPages} />}
    >
      {events.isPending ? <Skeleton height={SKELETON_HEIGHT} radius="var(--chakra-radii-md)" /> : null}
      {events.isError && !events.data ? (
        <InlineAlert
          error={events.error}
          tone="danger"
          title={RUN_COPY.historyFailed}
          action={
            <Button size="sm" onClick={() => void events.refetch()}>
              {RUN_COPY.retry}
            </Button>
          }
        >
          {errorMessage(events.error)}
        </InlineAlert>
      ) : null}
      {events.data ? <Timeline events={events.data} showPages={showPages} /> : null}
    </Panel>
  )
}

export default RunHistory
