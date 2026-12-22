import type { Run } from '../../../shared/models/api'
import { formatCount, plural } from '../../../shared/utils/format'
import { isRunSettled } from '../../../shared/utils/runs/runEvents'
import { sumTokenUsage, unreportedNote } from '../../../shared/utils/runs/tokenUsage'
import { RUN_COPY } from '../constants/runCopy'
import styles from '../RunPage.module.css'
import { cameFromCache } from '../utils/runModels'

/** The tokens of the whole run, or why a finished one has none. */
const RunTokens = ({ run }: { run: Run }) => {
  if (run.token_usage.length === 0) {
    if (!isRunSettled(run)) return null
    const cached = run.status === 'completed' && cameFromCache(run)
    return <p className={styles.muted}>{cached ? RUN_COPY.tokensCached : RUN_COPY.tokensNone}</p>
  }
  const sum = sumTokenUsage(run.token_usage)
  const note = unreportedNote(sum)
  return (
    <>
      <p className={styles.tokensSum}>
        <strong>{RUN_COPY.tokensTotal}:</strong>{' '}
        {RUN_COPY.tokensSum(
          formatCount(sum.total),
          formatCount(sum.prompt),
          formatCount(sum.completion),
          plural(sum.calls, 'call', 'calls'),
        )}
      </p>
      {note ? <p className={styles.muted}>{note}</p> : null}
    </>
  )
}

export default RunTokens
