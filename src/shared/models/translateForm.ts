import { z } from 'zod'
import { TRANSLATE_ERRORS } from '../constants/translateLabels'
import { isPdf } from '../utils/pdf/isPdf'
import { checkPageSelection, pageSelectionShape } from './pageSelection'

const SERIES_MAX_LENGTH = 255
const MODEL_MAX_LENGTH = 80
const MODEL_PATTERN = /^[\x21-\x7E]+$/

const checkCustomModel = (values: { credentialId: string; model: string }, context: z.RefinementCtx) => {
  if (values.credentialId === '') {
    context.addIssue({ code: 'custom', path: ['credentialId'], message: TRANSLATE_ERRORS.credentialRequired })
  }
  if (values.model === '') {
    context.addIssue({ code: 'custom', path: ['model'], message: TRANSLATE_ERRORS.modelRequired })
  } else if (values.model.length > MODEL_MAX_LENGTH || !MODEL_PATTERN.test(values.model)) {
    context.addIssue({ code: 'custom', path: ['model'], message: TRANSLATE_ERRORS.modelFormat })
  }
}

type FileValues = { source: 'upload' | 'existing'; upload: File | null; fileId: string }

const checkFile = (values: FileValues, context: z.RefinementCtx) => {
  if (values.source === 'existing') {
    if (values.fileId === '') {
      context.addIssue({ code: 'custom', path: ['fileId'], message: TRANSLATE_ERRORS.documentRequired })
    }
    return
  }
  if (!values.upload) {
    context.addIssue({ code: 'custom', path: ['upload'], message: TRANSLATE_ERRORS.fileRequired })
  } else if (!isPdf(values.upload)) {
    context.addIssue({ code: 'custom', path: ['upload'], message: TRANSLATE_ERRORS.notPdf })
  }
}

/** Mirrors the API's `RunOptions` rules (openapi.yaml), with readable messages. */
export const translateFormSchema = z
  .object({
    /** Drop a new PDF, or pick one the account already has. */
    source: z.enum(['upload', 'existing']),
    upload: z.instanceof(File).nullable(),
    fileId: z.string(),
    ...pageSelectionShape,
    sourceLanguage: z.string().min(1, TRANSLATE_ERRORS.sourceRequired),
    targetLanguage: z.string().min(1, TRANSLATE_ERRORS.targetRequired),
    documentType: z.enum(['manga', 'document']),
    ocrEngine: z.enum(['rapidocr', 'llm_ocr', 'pymupdf', 'pymupdf4llm', 'rapidtess']),
    ocrQuality: z.enum(['low', 'medium_low', 'medium', 'medium_high', 'high']),
    series: z.string().trim().max(SERIES_MAX_LENGTH, TRANSLATE_ERRORS.seriesTooLong),
    noCache: z.boolean(),
    /** Use another model than the saved settings for this run only. */
    customModel: z.boolean(),
    credentialId: z.string(),
    model: z.string().trim(),
  })
  .superRefine((values, context) => {
    checkFile(values, context)
    if (values.customModel) checkCustomModel(values, context)
    if (values.sourceLanguage && values.sourceLanguage === values.targetLanguage) {
      context.addIssue({ code: 'custom', path: ['targetLanguage'], message: TRANSLATE_ERRORS.sameLanguage })
    }
    checkPageSelection(values, context)
  })

export type TranslateFormValues = z.infer<typeof translateFormSchema>
