import type { DocumentStatusKind } from '../models/documentStatus'
import type { RunError, RunErrorCause, RunOptions, RunStepName } from '../models/api'

/** Actions on a run, wherever runs are listed. */
export const RUN_LABELS = {
  translate: 'Translate PDF',
  upload: 'Upload PDF for translation',
  cancelTranslation: 'Cancel translation',
  downloadTranslation: 'Download translated PDF',
  retry: 'Retry',
  retryWithSavedModels: 'Retry with my current models',
  details: 'Details',
  cancel: 'Cancel',
  cancelFailed: "Couldn't cancel. It may have just finished.",
} as const

export const STEP_LABELS: Record<RunStepName, string> = {
  ocr: 'OCR',
  translation: 'Translating',
  rendering: 'Rendering',
}

/** Status chip text; "Translating" and "Updating PDF" get a percentage appended. */
export const DOCUMENT_STATUS_LABELS: Record<DocumentStatusKind, string> = {
  original: 'Original',
  queued: 'Queued',
  running: 'Translating',
  translated: 'Translated',
  updating: 'Updating PDF',
  failed: 'Failed',
  canceled: 'Canceled',
}

export type RunErrorHelp = {
  message: string
  /** The fix is in the model settings. */
  needsSettings: boolean
}

/** Why a run failed, in words people can act on (PLAN.md §6.2). */
export const RUN_ERROR_HELP: Record<RunError, RunErrorHelp> = {
  credential_unavailable: {
    message: 'A model credential was deleted before the run started. Check your model settings.',
    needsSettings: true,
  },
  endpoint_not_allowed: {
    message: "A model endpoint now points to an address the server doesn't allow. Check your model settings.",
    needsSettings: true,
  },
  ocr_engine_unavailable: {
    message: "The server can't read this language with that OCR engine. Try another engine.",
    needsSettings: false,
  },
  ocr_failed: { message: "Reading the pages failed. Try again, or try another OCR engine.", needsSettings: false },
  translation_failed: {
    message: 'Translating failed. Test the connection in model settings and check the translation model name before retrying.',
    needsSettings: true,
  },
  rendering_failed: { message: 'Building the translated PDF failed. Retry with a smaller page range to isolate the problem.', needsSettings: false },
  timed_out: { message: 'The server stopped this task because it took too long. Try fewer pages at a time.', needsSettings: false },
  worker_lost: { message: 'The server stopped before it finished. Try again.', needsSettings: false },
  internal_error: { message: 'Something went wrong on the server. Try again.', needsSettings: false },
}

export const UNKNOWN_RUN_ERROR_HELP: RunErrorHelp = RUN_ERROR_HELP.internal_error

/** What the model provider answered, when it made a step fail. */
export const RUN_ERROR_CAUSE_HELP: Record<RunErrorCause, RunErrorHelp> = {
  provider_auth_failed: {
    message: 'The model provider refused your API key. Check the key in your model settings.',
    needsSettings: true,
  },
  model_not_found: {
    message: "The provider doesn't offer that model. Check the model name in your model settings.",
    needsSettings: true,
  },
  rate_limited: {
    message: 'The provider limited your requests, or your account is out of credit. Wait a moment, or check your plan.',
    needsSettings: false,
  },
  provider_unavailable: {
    message: "The model provider couldn't be reached or had an error. Try again in a moment.",
    needsSettings: false,
  },
  context_too_long: {
    message: "There was too much text for the model to process at once. Choose a model with a larger context window.",
    needsSettings: true,
  },
  content_refused: {
    message: "The provider's content policy refused part of this document. Try another model.",
    needsSettings: true,
  },
  request_rejected: {
    message: 'The provider rejected a request. Check that the model fits the step: LLM OCR needs a model that reads images.',
    needsSettings: true,
  },
  provider_error: { message: 'The model provider returned an error. Try again, or try another model.', needsSettings: false },
}

/** The step a provider error happened in, before its message. */
export const RUN_ERROR_STEP_PREFIX: Partial<Record<RunError, string>> = {
  ocr_failed: 'Reading the pages failed.',
  translation_failed: 'Translating failed.',
  rendering_failed: 'Building the PDF failed.',
}

type DocumentType = NonNullable<RunOptions['document_type']>
type OcrEngine = NonNullable<RunOptions['ocr_engine']>
type OcrQuality = NonNullable<RunOptions['ocr_quality']>

export const DOCUMENT_TYPE_OPTIONS: { value: DocumentType; label: string }[] = [
  { value: 'manga', label: 'Manga' },
  { value: 'document', label: 'Document' },
]

/** Every engine, best for most documents first, with what each is good at. */
export const OCR_ENGINE_OPTIONS: { value: OcrEngine; label: string; description: string }[] = [
  {
    value: 'llm_ocr',
    label: 'Your model (LLM)',
    description: 'Perfect for complex layouts: manga, tables, columns, handwriting. Needs a model that reads images.',
  },
  {
    value: 'rapidocr',
    label: 'RapidOCR',
    description: 'Perfect for daily documents with simple layouts. Runs on the server, at no model cost.',
  },
  {
    value: 'rapidtess',
    label: 'Tesseract',
    description: 'Classic OCR for clean scans of printed text. Runs on the server.',
  },
  {
    value: 'pymupdf',
    label: 'Text in the PDF (PyMuPDF)',
    description: "Instant for digital PDFs that already contain text. Can't read scans or images.",
  },
  {
    value: 'pymupdf4llm',
    label: 'Text in the PDF, structured (PyMuPDF4LLM)',
    description: 'Like PyMuPDF, but keeps headings, lists and tables together. Digital PDFs only.',
  },
]

export const OCR_QUALITY_OPTIONS: { value: OcrQuality; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium_low', label: 'Medium-low' },
  { value: 'medium', label: 'Medium' },
  { value: 'medium_high', label: 'Medium-high' },
  { value: 'high', label: 'High' },
]

export const DEFAULT_RUN_OPTIONS = {
  documentType: 'manga',
  ocrEngine: 'llm_ocr',
  ocrQuality: 'medium',
} as const satisfies { documentType: DocumentType; ocrEngine: OcrEngine; ocrQuality: OcrQuality }

/** These are hints inferred from the provider response. Never quote its free text. */
export const PROVIDER_GUIDANCE = {
  billing_mode: 'Check the billing mode allowed by your API key and whether your plan covers this model.',
  insufficient_credit: 'Check your provider balance and spending limits before retrying.',
  image_unsupported: 'This request included an image. Choose a model that accepts image input or try a different OCR engine.',
  invalid_image: 'The provider rejected the image. Try a lower OCR quality setting or a different OCR engine.',
  schema_unsupported: 'The provider rejected the requested response format. Choose a model that supports structured JSON output.',
  invalid_key: 'The provider rejected authentication. Check the API key in model settings.',
  model_unavailable: 'Check the model ID and whether the provider offers it for your account.',
  rate_limit: 'The provider limited requests. Wait before retrying and check your quota.',
  context_limit: 'The request exceeded the model’s context limit. Choose a model with a larger context window.',
  payload_too_large: 'The request was too large. Try a lower OCR quality setting or fewer pages.',
  access_denied: 'The provider denied access. Check the permissions on your key and model.',
  invalid_response: 'The model client couldn’t read the provider’s response. Check that the endpoint supports the configured API format.',
  upstream_failure: 'The provider reported a server error. Check its service status and retry later.',
} as const
