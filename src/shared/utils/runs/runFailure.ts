import { RUN_ERROR_CAUSE_SHORT, RUN_ERROR_SHORT } from '../../constants/activityLabels'
import {
  RUN_ERROR_CAUSE_HELP,
  RUN_ERROR_HELP,
  RUN_ERROR_STEP_PREFIX,
  UNKNOWN_RUN_ERROR_HELP,
  type RunErrorHelp,
} from '../../constants/runLabels'
import type { Run } from '../../models/api'

type FailedRun = Pick<Run, 'error' | 'error_cause'>

/** Why a run failed, in words people can act on. The provider's answer wins over the step. */
export const runFailureHelp = (run: FailedRun): RunErrorHelp => {
  if (!run.error) return UNKNOWN_RUN_ERROR_HELP
  if (!run.error_cause) return RUN_ERROR_HELP[run.error]
  const cause = RUN_ERROR_CAUSE_HELP[run.error_cause]
  const step = RUN_ERROR_STEP_PREFIX[run.error]
  return { ...cause, message: step ? `${step} ${cause.message}` : cause.message }
}

/** A few words for one-line lists. */
export const runFailureShort = (run: FailedRun): string | null => {
  if (run.error_cause) return RUN_ERROR_CAUSE_SHORT[run.error_cause]
  return run.error ? RUN_ERROR_SHORT[run.error] : null
}
