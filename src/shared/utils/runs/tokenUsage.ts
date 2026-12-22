import { MODEL_LABELS } from '../../constants/modelLabels'
import type { TokenUsage } from '../../models/api'

export type TokenSum = { prompt: number; completion: number; total: number; calls: number; unreportedCalls: number }

/** Adds up token counts, such as those of every step of a run. */
export const sumTokenUsage = (usage: TokenUsage[]): TokenSum => {
  const sum: TokenSum = { prompt: 0, completion: 0, total: 0, calls: 0, unreportedCalls: 0 }
  for (const row of usage) {
    sum.prompt += row.prompt_tokens
    sum.completion += row.completion_tokens
    sum.total += row.prompt_tokens + row.completion_tokens
    sum.calls += row.calls
    sum.unreportedCalls += row.unreported_calls
  }
  return sum
}

/** Says that the counts are too low, or null when every call reported its tokens. */
export const unreportedNote = ({ calls, unreportedCalls }: TokenSum): string | null =>
  unreportedCalls > 0 ? MODEL_LABELS.unreportedCalls(unreportedCalls, calls) : null
