import { Link } from '@tanstack/react-router'
import { History, RotateCcw, Settings, X } from 'lucide-react'
import { useState } from 'react'
import DocumentStatusChip from '../../../shared/components/documents/DocumentStatusChip'
import Button from '../../../shared/components/ui/Button'
import { buttonClasses } from '../../../shared/components/ui/buttonClasses'
import EmptyState from '../../../shared/components/ui/EmptyState'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import StepProgress from '../../../shared/components/ui/StepProgress'
import { runFailureHelp } from '../../../shared/utils/runs/runFailure'
import { useJobActions } from '../../../shared/hooks/useJobActions'
import { useNow } from '../../../shared/hooks/useNow'
import type { PdfFile, Run } from '../../../shared/models/api'
import { apiClient, unwrap } from '../../../shared/utils/api/apiClient'
import { errorMessage } from '../../../shared/utils/api/errorMessage'
import { toProgressSteps } from '../../../shared/utils/jobs/jobView'
import { isRunSettled } from '../../../shared/utils/runs/runEvents'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'
import styles from '../WorkspacePage.module.css'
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
  const { start } = useJobActions()
  const [cancelError, setCancelError] = useState<string | null>(null)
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

  const cancel = async () => {
    setCancelError(null)
    try {
      await unwrap(apiClient.POST('/runs/{run_id}/cancel', { params: { path: { run_id: latest.id } } }))
      onChanged()
    } catch (error) {
      setCancelError(`${WORKSPACE_COPY.cancelFailed} ${errorMessage(error)}`)
    }
  }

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
            <Button size="sm" leadingIcon={<X />} onClick={() => void cancel()}>
              {WORKSPACE_COPY.cancel}
            </Button>
          )}
          {cancelError ? <p className={styles.errorText}>{cancelError}</p> : null}
        </section>
      ) : null}
      {latest.status === 'failed' ? (
        <InlineAlert
          tone="danger"
          title={help.message}
          action={
            help.needsSettings ? (
              <Link to="/settings/models" className={buttonClasses({ size: 'sm' })}>
                <Settings aria-hidden="true" size={16} />
                {WORKSPACE_COPY.openSettings}
              </Link>
            ) : (
              <Button
                size="sm"
                leadingIcon={<RotateCcw />}
                onClick={() => start({ kind: 'stored', file }, { ...latest.options, llm: null })}
              >
                {WORKSPACE_COPY.retryRun}
              </Button>
            )
          }
        />
      ) : null}
      <section className={styles.panelSection}>
        <h3 className={styles.panelSubtitle}>{WORKSPACE_COPY.options}</h3>
        <RunOptions run={latest} />
      </section>
      <section className={styles.panelSection}>
        <h3 className={styles.panelSubtitle}>{WORKSPACE_COPY.history}</h3>
        <RunHistory runs={runs.slice(0, HISTORY_LIMIT)} shownRunId={shownRunId} now={now} onShow={onShow} />
      </section>
    </aside>
  )
}

export default RunPanel
