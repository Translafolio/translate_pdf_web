import type { LlmStepSettings, Run } from '../../../shared/models/api'
import { MODEL_JOBS } from '../constants/runCopy'

export type RunModel = { id: keyof typeof MODEL_JOBS; settings: LlmStepSettings }

const JOBS = Object.keys(MODEL_JOBS) as RunModel['id'][]

/** The model behind each job of a run. Only the LLM engine reads pages with a model. */
export const runModels = (run: Run): RunModel[] => {
  const { llm } = run.options
  if (!llm) return []
  return JOBS.filter((id) => id !== 'ocr' || run.options.ocr_engine === 'llm_ocr').map((id) => ({
    id,
    settings: llm[id] ?? llm.default,
  }))
}
