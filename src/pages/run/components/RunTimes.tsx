import Panel from '../../../shared/components/ui/Panel'
import type { Run } from '../../../shared/models/api'
import { formatDateTime, formatDuration } from '../../../shared/utils/format'
import { RUN_COPY } from '../constants/runCopy'
import styles from '../RunPage.module.css'

export type RunTimesProps = {
  run: Run
  /** When the translation itself ended, before any later update of the PDF. */
  endedAt: string | null
  now: number
}

const When = ({ iso }: { iso: string | null }) =>
  iso ? <time dateTime={iso}>{formatDateTime(iso)}</time> : <>{RUN_COPY.notYet}</>

const lasted = (from: string | null, to: number | null) =>
  from && to !== null ? formatDuration(to - Date.parse(from)) : RUN_COPY.none

/** When the run was created, started and finished, and how long each part took. */
const RunTimes = ({ run, endedAt, now }: RunTimesProps) => {
  const end = endedAt ? Date.parse(endedAt) : now
  return (
    <Panel title={RUN_COPY.times}>
      <dl className={styles.properties}>
        <dt>{RUN_COPY.created}</dt>
        <dd>
          <When iso={run.created_at} />
        </dd>
        <dt>{RUN_COPY.started}</dt>
        <dd>
          <When iso={run.started_at} />
        </dd>
        <dt>{RUN_COPY.finished}</dt>
        <dd>
          <When iso={endedAt} />
        </dd>
        <dt>{RUN_COPY.waited}</dt>
        <dd>{lasted(run.created_at, run.started_at ? Date.parse(run.started_at) : end)}</dd>
        <dt>{RUN_COPY.took}</dt>
        <dd>{lasted(run.started_at, end)}</dd>
      </dl>
    </Panel>
  )
}

export default RunTimes
