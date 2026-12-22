import type { UploadProgress } from '../../../shared/utils/api/sendWithProgress'
import { TOOL_RUN_COPY } from '../constants/toolRunCopy'
import styles from './ToolRun.module.css'

/** How far the upload is, then that the server is working. */
const ToolProgress = ({ upload }: { upload: UploadProgress | null }) => {
  const isUploading = upload !== null && upload.loaded < upload.total
  const percent = isUploading ? Math.floor((upload.loaded / upload.total) * 100) : 100
  return (
    <div className={styles.progress}>
      <div className={styles.progressText}>
        <span role="status">{isUploading ? TOOL_RUN_COPY.uploading : TOOL_RUN_COPY.working}</span>
        {isUploading ? <span aria-hidden="true">{percent}%</span> : null}
      </div>
      <div
        className={styles.track}
        role="progressbar"
        aria-label={TOOL_RUN_COPY.progress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={isUploading ? percent : undefined}
      >
        <div className={styles.bar} data-working={!isUploading} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

export default ToolProgress
