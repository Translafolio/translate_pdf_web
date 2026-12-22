import type { LlmStepSettings, Run } from '../../../shared/models/api'
import { sumTokenUsage, type TokenSum } from '../../../shared/utils/runs/tokenUsage'
import { MODEL_JOBS } from '../constants/runCopy'

export type RunModel = {
  id: keyof typeof MODEL_JOBS
  settings: LlmStepSettings
  /** What the job used so far, or null when it called no model. */
  tokens: TokenSum | null
}

const JOBS = Object.keys(MODEL_JOBS) as RunModel['id'][]

/** The model behind each job of a run, and its tokens. Only the LLM engine reads pages with a model. */
export const runModels = (run: Run): RunModel[] => {
  const { llm } = run.options
  if (!llm) return []
  return JOBS.filter((id) => id !== 'ocr' || run.options.ocr_engine === 'llm_ocr').map((id) => {
    const usage = run.token_usage.filter((row) => row.step === id)
    return { id, settings: llm[id] ?? llm.default, tokens: usage.length > 0 ? sumTokenUsage(usage) : null }
  })
}

/** Whether a finished run reused every page it read and translated, so it had nothing to ask a model. */
export const cameFromCache = (run: Run) =>
  run.cache_hit === true ||
  run.steps
    .filter((step) => step.name !== 'rendering')
    .every((step) => step.total_pages !== null && step.total_pages > 0 && step.cached_pages >= step.total_pages)
