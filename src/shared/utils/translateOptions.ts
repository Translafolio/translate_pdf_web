import { DEFAULT_RUN_OPTIONS } from '../constants/runLabels'
import type { PdfFile, RunOptions } from '../models/api'
import type { TranslateFormValues } from '../models/translateForm'
import { pagesBetween, parsePageList, parsePageNumber } from './pageRange'
import type { TranslatePreferences } from './storage/translatePreferences'

/**
 * The form's starting values: the last pair and type used, then the API's defaults.
 * A stored file starts on it; anything else starts on dropping a new PDF.
 */
export const translateFormDefaults = (
  preferences: TranslatePreferences,
  upload: File | null,
  stored: PdfFile | null = null,
): TranslateFormValues => ({
  source: stored ? 'existing' : 'upload',
  upload,
  fileId: stored?.id ?? '',
  pageCount: stored?.page_count ?? null,
  sourceLanguage: preferences.sourceLanguage ?? '',
  targetLanguage: preferences.targetLanguage ?? '',
  documentType: preferences.documentType ?? DEFAULT_RUN_OPTIONS.documentType,
  pagesMode: 'all',
  pageFrom: '1',
  pageTo: stored ? String(stored.page_count) : '',
  pageList: '',
  ocrEngine: DEFAULT_RUN_OPTIONS.ocrEngine,
  ocrQuality: DEFAULT_RUN_OPTIONS.ocrQuality,
  series: '',
  noCache: false,
  customModel: false,
  credentialId: '',
  model: '',
})

const selectedPages = (values: TranslateFormValues): number[] | null => {
  if (values.pagesMode === 'range') {
    const first = parsePageNumber(values.pageFrom)
    const last = parsePageNumber(values.pageTo)
    return first === null || last === null ? null : pagesBetween(first, last)
  }
  if (values.pagesMode === 'list') {
    const parsed = parsePageList(values.pageList)
    return 'pages' in parsed ? parsed.pages : null
  }
  return null
}

/** The request body of `POST /files/{file_id}/runs`. */
export const toRunOptions = (values: TranslateFormValues): RunOptions => ({
  source_language: values.sourceLanguage,
  target_language: values.targetLanguage,
  document_type: values.documentType,
  ocr_engine: values.ocrEngine,
  ocr_quality: values.ocrQuality,
  pages: selectedPages(values),
  series: values.series.trim() === '' ? null : values.series.trim(),
  no_cache: values.noCache,
  // Null uses the saved model settings.
  llm: values.customModel
    ? {
        default: {
          credential_id: values.credentialId,
          model: values.model,
          context_window_tokens: null,
          max_output_tokens: null,
        },
      }
    : null,
})
