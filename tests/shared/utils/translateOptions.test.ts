import { describe, expect, it } from 'vitest'
import { DEFAULT_RUN_OPTIONS } from '@/shared/constants/runLabels'
import type { PdfFile } from '@/shared/models/api'
import { toRunOptions, translateFormDefaults } from '@/shared/utils/translateOptions'

const stored = { id: 'f1', name: 'book.pdf', page_count: 12 } as PdfFile

describe('translateFormDefaults', () => {
  it('starts on a new upload with the API defaults', () => {
    const upload = new File([''], 'a.pdf')
    const values = translateFormDefaults({}, upload)
    expect(values).toMatchObject({
      source: 'upload',
      upload,
      fileId: '',
      pageCount: null,
      sourceLanguage: '',
      targetLanguage: '',
      documentType: DEFAULT_RUN_OPTIONS.documentType,
      pagesMode: 'all',
      pageTo: '',
    })
  })

  it('starts on the last languages and document type used', () => {
    const values = translateFormDefaults({ sourceLanguage: 'ja', targetLanguage: 'en', documentType: 'manga' }, null)
    expect(values).toMatchObject({ sourceLanguage: 'ja', targetLanguage: 'en', documentType: 'manga' })
  })

  it('starts on a stored file, to its last page', () => {
    expect(translateFormDefaults({}, null, stored)).toMatchObject({
      source: 'existing',
      fileId: 'f1',
      pageCount: 12,
      pageTo: '12',
    })
  })
})

describe('toRunOptions', () => {
  const values = () => translateFormDefaults({ sourceLanguage: 'ja', targetLanguage: 'en' }, null)

  it('builds the request body with the saved model settings', () => {
    expect(toRunOptions(values())).toEqual({
      source_language: 'ja',
      target_language: 'en',
      document_type: DEFAULT_RUN_OPTIONS.documentType,
      ocr_engine: DEFAULT_RUN_OPTIONS.ocrEngine,
      ocr_quality: DEFAULT_RUN_OPTIONS.ocrQuality,
      pages: null,
      no_cache: false,
      llm: null,
    })
  })

  it('sends the pages and the model chosen for this run', () => {
    const options = toRunOptions({
      ...values(),
      pagesMode: 'list',
      pageList: '3, 1',
      customModel: true,
      credentialId: 'c1',
      model: 'gpt-x',
    })
    expect(options.pages).toEqual([1, 3])
    expect(options.llm).toEqual({
      default: { credential_id: 'c1', model: 'gpt-x', context_window_tokens: null, max_output_tokens: null },
    })
  })
})
