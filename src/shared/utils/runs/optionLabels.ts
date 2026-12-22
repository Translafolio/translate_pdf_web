import { DOCUMENT_TYPE_OPTIONS, OCR_ENGINE_OPTIONS, OCR_QUALITY_OPTIONS } from '../../constants/runLabels'
import type { RunOptions } from '../../models/api'

const labelOf = <T extends string>(options: { value: T; label: string }[], value: T) =>
  options.find((option) => option.value === value)?.label ?? value

type ReadingOptions = Pick<RunOptions, 'document_type' | 'ocr_engine' | 'ocr_quality'>

/** The names people know the options of a run or a text extraction by. */
export const optionLabels = (options: ReadingOptions) => ({
  documentType: labelOf(DOCUMENT_TYPE_OPTIONS, options.document_type),
  ocrEngine: labelOf(OCR_ENGINE_OPTIONS, options.ocr_engine),
  ocrQuality: labelOf(OCR_QUALITY_OPTIONS, options.ocr_quality),
})
