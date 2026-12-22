import ProgressRing from '../../../shared/components/ui/ProgressRing'
import type { PdfDownload } from '../../../shared/hooks/usePdfDocument'
import { formatBytes } from '../../../shared/utils/format'
import { WORKSPACE_COPY } from '../constants/workspaceCopy'
import styles from '../WorkspacePage.module.css'

/** How much of the PDF has arrived, over the canvas. It shows only when opening takes a moment. */
const OpeningPill = ({ download: { loaded, total } }: { download: PdfDownload }) => (
  <div className={styles.openingAnchor}>
    <div className={styles.openingPill}>
      {total === null ? null : (
        <ProgressRing value={loaded / total} label={WORKSPACE_COPY.openingProgress} size={20} strokeWidth={3} />
      )}
      <span>{WORKSPACE_COPY.opening}</span>
      {total === null ? null : (
        <span className={styles.openingBytes}>{WORKSPACE_COPY.openingBytes(formatBytes(loaded), formatBytes(total))}</span>
      )}
    </div>
  </div>
)

export default OpeningPill
