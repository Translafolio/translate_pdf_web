import { Link, useNavigate } from '@tanstack/react-router'
import { Settings } from 'lucide-react'
import RetryRunButton from '../../../shared/components/documents/RetryRunButton'
import { buttonClasses } from '../../../shared/components/ui/buttonClasses'
import InlineAlert from '../../../shared/components/ui/InlineAlert'
import { RUN_LABELS } from '../../../shared/constants/runLabels'
import type { PdfFile, Run } from '../../../shared/models/api'
import { taskDetails } from '../../../shared/utils/errorDetails'
import { runFailureHelp } from '../../../shared/utils/runs/runFailure'
import { RUN_COPY, STEP_NAMES, TIMELINE_COPY } from '../constants/runCopy'

export type RunFailureProps = { run: Run; file: PdfFile | null }

/** Why the run ended without a PDF, and the ways to start it again. */
const RunFailure = ({ run, file }: RunFailureProps) => {
  const navigate = useNavigate()
  if (run.status !== 'failed' && run.status !== 'canceled') return null

  const help = run.status === 'failed' ? runFailureHelp(run) : null
  const showModelActions = help?.needsSettings || (run.status === 'failed' && run.error === 'ocr_failed' && run.options.ocr_engine === 'llm_ocr')
  const step = run.steps.find((candidate) => candidate.status === 'failed' || candidate.status === 'stopped')
  const openRun = (started: Run) =>
    void navigate({ to: '/documents/$fileId/runs/$runId', params: { fileId: started.file_id, runId: started.id } })

  return (
    <InlineAlert
      tone={help ? 'danger' : 'info'}
      details={taskDetails(run)}
      failedAction={RUN_LABELS.translate}
      reportMessage={help?.message}
      title={help?.message ?? TIMELINE_COPY.canceled}
      action={
        <>
          {showModelActions ? (
            <Link to="/models" className={buttonClasses({ size: 'sm' })}>
              <Settings aria-hidden="true" size={16} />
              {RUN_COPY.openModels}
            </Link>
          ) : null}
          {file && showModelActions ? (
            <RetryRunButton file={file} run={run} variant="secondary" withSavedModels onStarted={openRun} />
          ) : null}
          {file ? <RetryRunButton file={file} run={run} variant="primary" onStarted={openRun} /> : null}
        </>
      }
    >
      {step ? RUN_COPY.failedAt(STEP_NAMES[step.name]) : null}
    </InlineAlert>
  )
}

export default RunFailure
