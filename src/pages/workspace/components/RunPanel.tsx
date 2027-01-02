import PagedList from '../../../shared/components/ui/PagedList'
import { Link } from '@tanstack/react-router'
import { History, Settings, X } from 'lucide-react'
import DocumentStatusChip from '../../../shared/components/documents/DocumentStatusChip'
import RetryRunButton from '../../../shared/components/documents/RetryRunButton'
import AdvancedDetails from '../../../shared/components/ui/AdvancedDetails'
import Button from '../../../shared/components/ui/Button'
import { buttonClasses } from '../../../shared/components/ui/buttonClasses'
import EmptyState from '../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import StepProgress from '../../../shared/components/ui/StepProgress'
import { taskDetails } from '../../../shared/utils/errorDetails'
import { runFailureHelp } from '../../../shared/utils/runs/runFailure'
import { RUN_LABELS } from '../../../shared/constants/runLabels'
import { useCancelRun } from '../../../shared/hooks/useCancelRun'
import { useNow } from '../../../shared/hooks/useNow'
import type { PdfFile, Run } from '../../../shared/models/api'
import { toProgressSteps } from '../../../shared/utils/jobs/jobView'
import { isRunSettled } from '../../../shared/utils/runs/runEvents'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'
import styles from '../WorkspacePage.styles'
import RunHistory from './RunHistory'
import RunOptions from './RunOptions'

const HISTORY_LIMIT = 10

export type RunPanelProps = {
  file: PdfFile
  runs: Run[]
  shownRunId: string | null
  onShow: (run: Run) => void
  onChanged: () => void
}

/** The latest run's live steps, its options, the error with a way out, and history (image 6). */
const RunPanel = ({ file, runs, shownRunId, onShow, onChanged }: RunPanelProps) => {
  const now = useNow()
  const { cancel, error: cancelError, details: cancelDetails } = useCancelRun(onChanged)
  const latest = runs[0] ?? null

  if (!latest) {
    return (
      <aside className={styles.panel} aria-labelledby="run-panel-title">
        <h2 id="run-panel-title" className={styles.panelTitle}>
          {WORKSPACE_COPY.panel}
        </h2>
        <EmptyState icon={<History />} title={WORKSPACE_COPY.panelNone} description={WORKSPACE_COPY.panelNoneText} />
      </aside>
    )
  }

  const active = !isRunSettled(latest)
  const help = runFailureHelp(latest)
  const steps = toProgressSteps(latest, latest.rendering ? 'rendering' : undefined)

  return (
    <aside className={styles.panel} aria-labelledby="run-panel-title">
      <header className={styles.panelHeader}>
        <h2 id="run-panel-title" className={styles.panelTitle}>
          {WORKSPACE_COPY.panel}
        </h2>
        <DocumentStatusChip run={latest} />
      </header>
      {active ? (
        <section className={styles.panelSection} aria-label={WORKSPACE_COPY.steps}>
          <StepProgress steps={steps} />
          {latest.rendering ? null : (
            <Button size="sm" leadingIcon={<X />} onClick={() => void cancel(latest)}>
              {RUN_LABELS.cancel}
            </Button>
          )}
          {cancelError ? (
            <>
              <p className={styles.errorText}>{cancelError}</p>
              <AdvancedDetails
                details={cancelDetails}
                failedAction={RUN_LABELS.cancelTranslation}
                message={cancelError}
              />
            </>
          ) : null}
        </section>
      ) : null}
      {latest.status === 'failed' ? (
        <InlineAlert
          tone="danger"
          details={taskDetails(latest)}
          failedAction={RUN_LABELS.translate}
          title={help.message}
          action={
            <>
              <RetryRunButton file={file} run={latest} variant="secondary" />
              {help.needsSettings ? (
                <Link to="/models" className={buttonClasses({ size: 'sm' })}>
                  <Settings aria-hidden="true" size={16} />
                  {WORKSPACE_COPY.openSettings}
                </Link>
              ) : null}
            </>
          }
        />
      ) : null}
      <section className={styles.panelSection}>
        <h3 className={styles.panelSubtitle}>{WORKSPACE_COPY.options}</h3>
        <RunOptions run={latest} />
      </section>
      <section className={styles.panelSection}>
        <h3 className={styles.panelSubtitle}>{WORKSPACE_COPY.history}</h3>
        <PagedList items={runs} size={HISTORY_LIMIT} label="Translation history">
          {(visible) => <RunHistory runs={visible} shownRunId={shownRunId} now={now} onShow={onShow} />}
        </PagedList>
      </section>
    </aside>
  )
}

export default RunPanel
