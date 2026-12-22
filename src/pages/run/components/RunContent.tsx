import { useNow } from '../../../shared/hooks/useNow'
import type { PdfFile, Run } from '../../../shared/models/api'
import { isRunSettled } from '../../../shared/utils/runs/runEvents'
import { useRunEvents } from '../hooks/useRunEvents'
import styles from '../RunPage.module.css'
import { stepDurations, translationEnd } from '../utils/runTimes'
import RunConfiguration from './RunConfiguration'
import RunFailure from './RunFailure'
import RunHistory from './RunHistory'
import RunModels from './RunModels'
import RunSteps from './RunSteps'
import RunTimes from './RunTimes'

export type RunContentProps = { run: Run; file: PdfFile | null }

/** Everything known about a loaded run. */
const RunContent = ({ run, file }: RunContentProps) => {
  const events = useRunEvents(run.id, !isRunSettled(run))
  const now = useNow()
  const known = events.data ?? []

  return (
    <>
      <RunFailure run={run} file={file} />
      <RunSteps run={run} durations={stepDurations(known, now)} />
      <div className={styles.columns}>
        <RunConfiguration run={run} pageCount={file?.page_count ?? null} />
        <RunTimes run={run} endedAt={translationEnd(run, known)} now={now} />
      </div>
      <RunModels run={run} />
      <RunHistory events={events} />
    </>
  )
}

export default RunContent
