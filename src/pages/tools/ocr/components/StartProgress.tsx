import { OCR_COPY } from '../constants/ocrCopy'
import type { StartStage } from '../hooks/useStartExtraction'
import styles from '../OcrPage.module.css'

/** What is happening to the file, with a bar while it uploads. */
const StartProgress = ({ stage }: { stage: StartStage }) => {
  const label = OCR_COPY[stage.name]
  const percent = stage.name === 'uploading' ? Math.round(stage.share * 100) : null
  return (
    <div className={styles.startProgress}>
      <p className={styles.startLabel}>
        <span role="status">{label}</span>
        {percent === null ? null : <span aria-hidden="true">{percent}%</span>}
      </p>
      {percent === null ? null : (
        <div
          className={styles.track}
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <span className={styles.trackFill} style={{ width: `${percent}%` }} />
        </div>
      )}
    </div>
  )
}

export default StartProgress
