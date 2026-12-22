import { z } from 'zod'
import { checkPageSelection, pageSelectionShape } from '../../../../shared/models/pageSelection'
import { isPdf } from '../../../../shared/utils/pdf/isPdf'
import { EXTRACT_ERRORS } from '../constants/ocrCopy'
import { isPicture } from '../utils/pictures'

type FileValues = { source: 'upload' | 'existing'; upload: File | null; fileId: string }

/** A picture becomes a PDF of one page, so there are no pages to choose. */
export const readsPicture = ({ source, upload }: Pick<FileValues, 'source' | 'upload'>) =>
  source === 'upload' && upload !== null && isPicture(upload)

const checkFile = (values: FileValues, context: z.RefinementCtx) => {
  if (values.source === 'existing') {
    if (values.fileId === '') {
      context.addIssue({ code: 'custom', path: ['fileId'], message: EXTRACT_ERRORS.documentRequired })
    }
    return
  }
  if (!values.upload) {
    context.addIssue({ code: 'custom', path: ['upload'], message: EXTRACT_ERRORS.fileRequired })
  } else if (!isPdf(values.upload) && !isPicture(values.upload)) {
    context.addIssue({ code: 'custom', path: ['upload'], message: EXTRACT_ERRORS.fileType })
  }
}

/** Mirrors the API's `TextExtractionOptions` rules (openapi.yaml), with readable messages. */
export const extractFormSchema = z
  .object({
    source: z.enum(['upload', 'existing']),
    upload: z.instanceof(File).nullable(),
    fileId: z.string(),
    ...pageSelectionShape,
    language: z.string().min(1, EXTRACT_ERRORS.languageRequired),
    documentType: z.enum(['manga', 'document']),
    ocrEngine: z.enum(['rapidocr', 'llm_ocr', 'pymupdf', 'pymupdf4llm', 'rapidtess']),
    ocrQuality: z.enum(['low', 'medium_low', 'medium', 'medium_high', 'high']),
    noCache: z.boolean(),
  })
  .superRefine((values, context) => {
    checkFile(values, context)
    if (!readsPicture(values)) checkPageSelection(values, context)
  })

export type ExtractFormValues = z.infer<typeof extractFormSchema>
