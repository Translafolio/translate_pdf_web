import { CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react'
import { OVERVIEW_COPY } from '../constants/overviewCopy'
import { useTextEdits } from '../stores/useTextEdits'
import styles from '../DocumentOverviewPage.module.css'

/** "Saving…", "Saved" or "Couldn't save · Retry" for the text editor (PLAN.md §5.3). */
const SaveIndicator = () => {
  const saves = useTextEdits((state) => state.saves)
  const retries = useTextEdits((state) => state.retries)
  const touched = useTextEdits((state) => state.touched)
  const states = Object.values(saves)

  if (states.includes('failed')) {
    return (
      <span className={styles.saveState} data-tone="danger" role="status">
        <CircleAlert aria-hidden="true" size={16} />
        {OVERVIEW_COPY.saveFailed}
        <button
          type="button"
          className={styles.linkButton}
          onClick={() => Object.values(retries).forEach((retry) => retry())}
        >
          {OVERVIEW_COPY.retrySave}
        </button>
      </span>
    )
  }
  if (states.includes('saving')) {
    return (
      <span className={styles.saveState} role="status">
        <LoaderCircle aria-hidden="true" size={16} className={styles.spin} />
        {OVERVIEW_COPY.saving}
      </span>
    )
  }
  if (!touched) return <span role="status" />
  return (
    <span className={styles.saveState} data-tone="success" role="status">
      <CircleCheck aria-hidden="true" size={16} />
      {OVERVIEW_COPY.saved}
    </span>
  )
}

export default SaveIndicator
