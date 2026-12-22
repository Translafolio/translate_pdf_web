import Panel from '../../../../shared/components/ui/Panel'
import StepProgress, { type ProgressStep } from '../../../../shared/components/ui/StepProgress'
import type { TextExtraction } from '../../../../shared/models/api'
import { EXTRACTION_COPY } from '../constants/ocrCopy'
import styles from '../ExtractionPage.module.css'

const toStep = (extraction: TextExtraction): ProgressStep => ({
  id: 'ocr',
  label: extraction.status === 'queued' ? EXTRACTION_COPY.waiting : EXTRACTION_COPY.reading,
  status: extraction.status === 'queued' ? 'pending' : 'running',
  completed: extraction.completed_pages,
  cached: extraction.cached_pages,
  total: extraction.total_pages,
})

/** How many pages are read so far. Pages from the cache show in a lighter shade. */
const ExtractionProgress = ({ extraction }: { extraction: TextExtraction }) => (
  <Panel title={EXTRACTION_COPY.progress} className={styles.progress}>
    <StepProgress steps={[toStep(extraction)]} />
    <p className={styles.muted}>{EXTRACTION_COPY.leaveNote}</p>
  </Panel>
)

export default ExtractionProgress
