import type { PdfFile, TextExtractionOptions } from '../../../../shared/models/api'
import { selectedPages } from '../../../../shared/utils/pageRange'
import { readsPicture, type ExtractFormValues } from '../models/extractForm'

/** The form's starting values: the API's defaults, for a document of the account or a new file. */
export const extractFormDefaults = (language: string, stored: PdfFile | null): ExtractFormValues => ({
  source: stored ? 'existing' : 'upload',
  upload: null,
  fileId: stored?.id ?? '',
  pageCount: stored?.page_count ?? null,
  pagesMode: 'all',
  pageFrom: '1',
  pageTo: stored ? String(stored.page_count) : '',
  pageList: '',
  language,
  documentType: 'document',
  ocrEngine: 'rapidocr',
  ocrQuality: 'medium',
  noCache: false,
})

/** The request body of `POST /files/{file_id}/text-extractions`. */
export const toExtractionOptions = (values: ExtractFormValues): TextExtractionOptions => ({
  language: values.language,
  document_type: values.documentType,
  ocr_engine: values.ocrEngine,
  ocr_quality: values.ocrQuality,
  pages: readsPicture(values) ? null : selectedPages(values),
  no_cache: values.noCache,
})
