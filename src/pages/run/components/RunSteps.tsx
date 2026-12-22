import Chip, { type StatusTone } from '../../../shared/components/ui/Chip'
import Panel from '../../../shared/components/ui/Panel'
import StepProgress from '../../../shared/components/ui/StepProgress'
import Table, { type TableColumn } from '../../../shared/components/ui/Table'
import type { Run, RunStep, RunStepName } from '../../../shared/models/api'
import { formatDuration } from '../../../shared/utils/format'
import { toProgressSteps } from '../../../shared/utils/jobs/jobView'
import { isRunSettled } from '../../../shared/utils/runs/runEvents'
import { RUN_COPY, STEP_NAMES, STEP_STATUS_LABELS } from '../constants/runCopy'
import styles from '../RunPage.module.css'

export type RunStepsProps = { run: Run; durations: ReadonlyMap<RunStepName, number> }

const STATUS_TONE: Record<RunStep['status'], StatusTone> = {
  pending: 'neutral',
  running: 'info',
  completed: 'success',
  failed: 'danger',
  stopped: 'neutral',
}

const pagesText = (step: RunStep) =>
  step.total_pages === null ? RUN_COPY.none : RUN_COPY.pagesOf(step.completed_pages, step.total_pages)

const buildColumns = (durations: RunStepsProps['durations']): TableColumn<RunStep>[] => [
  { id: 'step', header: RUN_COPY.step, primary: true, cell: (step) => STEP_NAMES[step.name] },
  {
    id: 'status',
    header: RUN_COPY.status,
    cell: (step) => (
      <Chip tone={STATUS_TONE[step.status]} size="sm" dot>
        {STEP_STATUS_LABELS[step.status]}
      </Chip>
    ),
  },
  { id: 'pages', header: RUN_COPY.pages, align: 'end', cell: pagesText },
  { id: 'cached', header: RUN_COPY.cached, align: 'end', cell: (step) => step.cached_pages },
  {
    id: 'time',
    header: RUN_COPY.time,
    align: 'end',
    cell: (step) => {
      const duration = durations.get(step.name)
      return duration === undefined ? RUN_COPY.none : formatDuration(duration)
    },
  },
]

/** Pages, cached pages and time of each step, with live bars while the run is under way. */
const RunSteps = ({ run, durations }: RunStepsProps) => (
  <Panel title={RUN_COPY.steps}>
    {isRunSettled(run) ? null : <StepProgress className={styles.progress} steps={toProgressSteps(run)} />}
    <Table
      caption={RUN_COPY.stepsCaption}
      columns={buildColumns(durations)}
      rows={run.steps}
      getRowKey={(step) => step.name}
      density="compact"
    />
  </Panel>
)

export default RunSteps
