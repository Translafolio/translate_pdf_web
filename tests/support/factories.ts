import type { LlmCredential, LlmSettings, LlmStepSettings, PdfFile, Run, RunEvent, RunStep, StorageUsage, TextBlock, TextExtraction, TokenUsage } from '@/shared/models/api'
import type { Job } from '@/shared/models/jobs'

export const step = (changes: Partial<RunStep> = {}): RunStep => ({
  name: 'ocr',
  status: 'pending',
  completed_pages: 0,
  cached_pages: 0,
  total_pages: null,
  ...changes,
})

/** A queued run with the three steps of the pipeline. Override what a test needs. */
export const makeRun = (changes: Partial<Run> = {}): Run =>
  ({
    id: 'run-1',
    file_id: 'file-1',
    status: 'queued',
    rendering: false,
    cache_hit: null,
    error: null,
    error_cause: null,
    provider_diagnostic: null,
    created_at: '2026-06-01T10:00:00Z',
    started_at: null,
    finished_at: null,
    options: {
      source_language: 'ja-JP',
      target_language: 'en',
      document_type: 'manga',
      ocr_engine: 'llm_ocr',
      ocr_quality: 'medium',
      pages: null,
      no_cache: false,
      llm: null,
    },
    steps: [step({ name: 'ocr' }), step({ name: 'translation' }), step({ name: 'rendering' })],
    token_usage: [],
    ...changes,
  }) as Run

/** A queued text extraction of file-1. Override what a test needs. */
export const makeExtraction = (changes: Partial<TextExtraction> = {}): TextExtraction =>
  ({
    id: 'ext-1',
    file_id: 'file-1',
    status: 'queued',
    options: { language: 'ja-JP', document_type: 'document', ocr_engine: 'rapidocr', ocr_quality: 'medium', pages: null, no_cache: false },
    model: null,
    completed_pages: 0,
    cached_pages: 0,
    total_pages: null,
    error: null,
    error_cause: null,
    provider_diagnostic: null,
    created_at: '2026-06-01T10:00:00Z',
    started_at: null,
    finished_at: null,
    ...changes,
  }) as TextExtraction

export const makeEvent = (changes: Partial<RunEvent> & Pick<RunEvent, 'type'>): RunEvent =>
  ({ created_at: '2026-06-01T10:05:00Z', ...changes }) as RunEvent

export const makeFile = (changes: Partial<PdfFile> = {}): PdfFile =>
  ({
    id: 'file-1',
    name: 'book.pdf',
    size_bytes: 2048,
    page_count: 10,
    translated_pages: 0,
    folder_id: null,
    created_at: '2026-06-01T10:00:00Z',
    latest_run: null,
    ...changes,
  }) as PdfFile

export const makeJob = (changes: Partial<Job> = {}): Job => ({
  id: 'job-1',
  fileName: 'book.pdf',
  fileId: 'file-1',
  source: null,
  options: null,
  upload: null,
  run: null,
  following: false,
  failure: null,
  notice: null,
  collapsed: false,
  ...changes,
})

/** A run in each stage that pages tell apart: half translated, done, and failed. */
export const runningRun = (changes: Partial<Run> = {}) =>
  makeRun({
    id: 'run-live',
    file_id: 'file-live',
    status: 'running',
    created_at: '2026-06-10T11:00:00Z',
    started_at: '2026-06-10T11:30:00Z',
    steps: [
      step({ name: 'ocr', status: 'completed', completed_pages: 4, total_pages: 4 }),
      step({ name: 'translation', status: 'running', completed_pages: 2, total_pages: 4 }),
      step({ name: 'rendering' }),
    ],
    ...changes,
  })

export const completedRun = (changes: Partial<Run> = {}) =>
  makeRun({
    id: 'run-done',
    file_id: 'file-done',
    status: 'completed',
    created_at: '2026-06-09T09:00:00Z',
    started_at: '2026-06-09T09:00:00Z',
    finished_at: '2026-06-09T09:05:00Z',
    steps: [
      step({ name: 'ocr', status: 'completed', completed_pages: 8, total_pages: 8 }),
      step({ name: 'translation', status: 'completed', completed_pages: 8, total_pages: 8 }),
      step({ name: 'rendering', status: 'completed', completed_pages: 8, total_pages: 8 }),
    ],
    ...changes,
  })

export const failedRun = (changes: Partial<Run> = {}) =>
  makeRun({ id: 'run-bad', file_id: 'file-bad', status: 'failed', error: 'ocr_failed', created_at: '2026-06-08T09:00:00Z', ...changes })

export const makeTokenUsage = (changes: Partial<TokenUsage> = {}): TokenUsage => ({
  step: 'translation',
  provider: 'openai',
  model: 'gpt-x',
  prompt_tokens: 1000,
  completion_tokens: 500,
  calls: 3,
  unreported_calls: 0,
  ...changes,
})

export const MB = 1024 * 1024

/** 10 MB of 100 MB used, by 3 files. */
export const makeStorageUsage = (changes: Partial<StorageUsage> = {}): StorageUsage => ({
  file_count: 3,
  max_files: 100,
  page_count: 30,
  used_bytes: 10 * MB,
  max_bytes: 100 * MB,
  translated_bytes: 4 * MB,
  in_progress_bytes: 1 * MB,
  edited_bytes: 1 * MB,
  extracted_bytes: 1 * MB,
  ...changes,
})

export const makeBlock = (page: number, order: number, changes: Partial<TextBlock> = {}): TextBlock => ({
  id: `b${page}-${order}`,
  page,
  order,
  source_text: `source ${page}.${order}`,
  translated_text: `text ${page}.${order}`,
  edited: false,
  bbox: { x: 0, y: 0, width: 1, height: 1 },
  ...changes,
})

export const makeCredential = (changes: Partial<LlmCredential> = {}): LlmCredential => ({
  id: 'c1',
  name: 'Work OpenAI',
  provider: 'openai',
  base_url: null,
  verify_tls: true,
  api_key_last_four: 'abcd',
  ...changes,
}) as LlmCredential

export const makeStepSettings = (credential_id: string, model: string, changes: Partial<LlmStepSettings> = {}): LlmStepSettings => ({
  credential_id,
  model,
  context_window_tokens: null,
  max_output_tokens: null,
  ...changes,
})

export const makeLlmSettings = (changes: Partial<LlmSettings> = {}): LlmSettings => ({
  default: makeStepSettings('c1', 'gpt-4o'),
  translation: null,
  ocr: makeStepSettings('c1', 'text-only'),
  layout: null,
  font_selection: null,
  ...changes,
})

/** The models a run was started with: its own translation and layout model, the default for the rest. */
export const RUN_LLM = {
  default: makeStepSettings('c1', 'gpt-4o', { context_window_tokens: 128_000 }),
  translation: makeStepSettings('gone', 'gpt-translate', { max_output_tokens: 4000 }),
  ocr: null,
  layout: makeStepSettings('c1', 'gpt-layout'),
  font_selection: null,
} as unknown as NonNullable<Run['options']['llm']>

/** A finished run of file-1 that used models, 10 pages and 1,500 tokens. */
export const translatedRun = (changes: Partial<Run> = {}) =>
  makeRun({
    status: 'completed',
    created_at: '2026-06-10T10:00:00Z',
    started_at: '2026-06-10T10:01:00Z',
    finished_at: '2026-06-10T10:06:00Z',
    options: { ...makeRun().options, llm: RUN_LLM },
    token_usage: [makeTokenUsage({ model: 'gpt-translate' })],
    steps: [
      step({ name: 'ocr', status: 'completed', completed_pages: 10, cached_pages: 2, total_pages: 10 }),
      step({ name: 'translation', status: 'completed', completed_pages: 10, total_pages: 10 }),
      step({ name: 'rendering', status: 'completed', completed_pages: 10, total_pages: null }),
    ],
    ...changes,
  })
