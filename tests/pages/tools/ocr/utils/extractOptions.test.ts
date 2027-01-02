import { describe, expect, it } from 'vitest'
import type { PdfFile } from '@/shared/models/api'
import type { ExtractFormValues } from '@/pages/tools/ocr/models/extractForm'
import { extractFormDefaults, toExtractionOptions } from '@/pages/tools/ocr/utils/extractOptions'
import { makeFile } from '@support/factories'

const stored = makeFile({ id: 'file-7', page_count: 9 }) as PdfFile
const values = (changes: Partial<ExtractFormValues> = {}): ExtractFormValues => ({
  ...extractFormDefaults('ja-JP', null),
  ...changes,
})
const pdf = new File(['x'], 'a.pdf', { type: 'application/pdf' })
const picture = new File(['x'], 'a.png', { type: 'image/png' })

describe('extractFormDefaults', () => {
  it('starts a new file from the API defaults', () => {
    expect(extractFormDefaults('fr', null)).toEqual({
      source: 'upload',
      upload: null,
      fileId: '',
      pageCount: null,
      skipPages: '',
      pageList: '',
      language: 'fr',
      documentType: 'document',
      ocrEngine: 'rapidocr',
      ocrQuality: 'medium',
      noCache: false,
    })
  })

  it('starts a document of the account with all its pages', () => {
    expect(extractFormDefaults('fr', stored)).toMatchObject({ source: 'existing', fileId: 'file-7', pageCount: 9 })
  })
})

describe('toExtractionOptions', () => {
  it('turns the values into the request', () => {
    expect(toExtractionOptions(values({ upload: pdf, pageList: '2, 1' }))).toEqual({
      language: 'ja-JP',
      document_type: 'document',
      ocr_engine: 'rapidocr',
      ocr_quality: 'medium',
      pages: [1, 2],
      no_cache: false,
    })
  })

  it('reads all the pages when none are chosen', () => {
    expect(toExtractionOptions(values({ upload: pdf }))).toMatchObject({ pages: null })
  })

  it('has no pages for a picture, whatever was typed', () => {
    expect(toExtractionOptions(values({ upload: picture, pageList: '2' }))).toMatchObject({ pages: null })
  })

  it('passes the engine, the quality and the cache choice on', () => {
    expect(
      toExtractionOptions(values({ ocrEngine: 'llm_ocr', ocrQuality: 'high', documentType: 'manga', noCache: true })),
    ).toMatchObject({
      ocr_engine: 'llm_ocr',
      ocr_quality: 'high',
      document_type: 'manga',
      no_cache: true,
    })
  })
})
