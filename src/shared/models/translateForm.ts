import { z } from 'zod'
import { TRANSLATE_ERRORS } from '../constants/translateLabels'
import { MAX_PAGE_NUMBER, parsePageList, parsePageNumber } from '../utils/pageRange'

const PDF_TYPE = 'application/pdf'
const PDF_EXTENSION = /\.pdf$/i
const SERIES_MAX_LENGTH = 255
const MODEL_MAX_LENGTH = 80
const MODEL_PATTERN = /^[\x21-\x7E]+$/

const isPdf = (file: File) => file.type === PDF_TYPE || PDF_EXTENSION.test(file.name)

const LIST_ERRORS = {
  format: () => TRANSLATE_ERRORS.pageListFormat,
  too_low: () => TRANSLATE_ERRORS.pageTooLow,
  too_high: (maxPage: number) => TRANSLATE_ERRORS.pageTooHigh(maxPage),
}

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

type RangeValues = { pageFrom: string; pageTo: string }

/** One end of a range: a page that exists. */
const checkRangeEnd = (
  input: string,
  path: keyof RangeValues,
  maxPage: number,
  context: z.RefinementCtx,
): number | null => {
  const page = parsePageNumber(input)
  if (input.trim() === '') {
    const message = path === 'pageFrom' ? TRANSLATE_ERRORS.pageFromRequired : TRANSLATE_ERRORS.pageToRequired
    context.addIssue({ code: 'custom', path: [path], message })
    return null
  }
  if (page === null) {
    context.addIssue({ code: 'custom', path: [path], message: TRANSLATE_ERRORS.pageNumber })
    return null
  }
  if (page < 1) {
    context.addIssue({ code: 'custom', path: [path], message: TRANSLATE_ERRORS.pageTooLow })
    return null
  }
  if (page > maxPage) {
    context.addIssue({ code: 'custom', path: [path], message: TRANSLATE_ERRORS.pageTooHigh(maxPage) })
    return null
  }
  return page
}

const checkRange = (values: RangeValues, maxPage: number, context: z.RefinementCtx) => {
  const first = checkRangeEnd(values.pageFrom, 'pageFrom', maxPage, context)
  const last = checkRangeEnd(values.pageTo, 'pageTo', maxPage, context)
  if (first === null || last === null || last >= first) return
  context.addIssue({ code: 'custom', path: ['pageTo'], message: TRANSLATE_ERRORS.pageToBeforeFrom(first) })
}

const checkList = (input: string, maxPage: number, context: z.RefinementCtx) => {
  if (input.trim() === '') {
    context.addIssue({ code: 'custom', path: ['pageList'], message: TRANSLATE_ERRORS.pageListRequired })
    return
  }
  const parsed = parsePageList(input, maxPage)
  if ('error' in parsed) {
    context.addIssue({ code: 'custom', path: ['pageList'], message: LIST_ERRORS[parsed.error](maxPage) })
  }
}

/** Mirrors the API's `RunOptions` rules (openapi.yaml), with readable messages. */
export const translateFormSchema = z
  .object({
    /** Drop a new PDF, or pick one the account already has. */
    source: z.enum(['upload', 'existing']),
    upload: z.instanceof(File).nullable(),
    fileId: z.string(),
    /** Pages of the chosen document, when known, so page numbers can be checked. */
    pageCount: z.number().int().positive().nullable(),
    sourceLanguage: z.string().min(1, TRANSLATE_ERRORS.sourceRequired),
    targetLanguage: z.string().min(1, TRANSLATE_ERRORS.targetRequired),
    documentType: z.enum(['manga', 'document']),
    pagesMode: z.enum(['all', 'range', 'list']),
    pageFrom: z.string(),
    pageTo: z.string(),
    pageList: z.string(),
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
    const maxPage = values.pageCount ?? MAX_PAGE_NUMBER
    if (values.pagesMode === 'range') checkRange(values, maxPage, context)
    if (values.pagesMode === 'list') checkList(values.pageList, maxPage, context)
  })

export type TranslateFormValues = z.infer<typeof translateFormSchema>
