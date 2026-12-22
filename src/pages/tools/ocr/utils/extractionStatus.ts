import type { TextExtraction } from '../../../../shared/models/api'
import type { DocumentStatus } from '../../../../shared/models/documentStatus'
import { EXTRACTION_STATUS_LABELS } from '../constants/ocrCopy'

type ExtractionStatus = Pick<DocumentStatus, 'label' | 'tone' | 'progress'>

const TONES: Record<TextExtraction['status'], DocumentStatus['tone']> = {
  queued: 'warning',
  running: 'info',
  completed: 'success',
  failed: 'danger',
  canceled: 'neutral',
}

/** The chip of an extraction, with the share of its pages that is read while it runs. */
export const extractionStatus = ({ status, completed_pages, total_pages }: TextExtraction): ExtractionStatus => {
  const label = EXTRACTION_STATUS_LABELS[status]
  const tone = TONES[status]
  if (status !== 'running') return { label, tone, progress: null }
  const share = total_pages ? Math.min(1, completed_pages / total_pages) : 0
  return { label: `${label} ${Math.round(share * 100)}%`, tone, progress: share }
}
