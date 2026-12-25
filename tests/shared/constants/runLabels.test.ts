import { describe, expect, it } from 'vitest'
import {
  DEFAULT_RUN_OPTIONS,
  DOCUMENT_TYPE_OPTIONS,
  OCR_ENGINE_OPTIONS,
  OCR_QUALITY_OPTIONS,
  RUN_ERROR_CAUSE_HELP,
  RUN_ERROR_HELP,
  UNKNOWN_RUN_ERROR_HELP,
} from '@/shared/constants/runLabels'

describe('run error help', () => {
  it('has a message for every run error and cause', () => {
    for (const help of [...Object.values(RUN_ERROR_HELP), ...Object.values(RUN_ERROR_CAUSE_HELP)]) {
      expect(help.message).not.toBe('')
      expect(typeof help.needsSettings).toBe('boolean')
    }
  })

  it('falls back on the internal error for an error nobody knows', () => {
    expect(UNKNOWN_RUN_ERROR_HELP).toBe(RUN_ERROR_HELP.internal_error)
  })
})

describe('DEFAULT_RUN_OPTIONS', () => {
  it('starts on a document type, engine and quality that are offered', () => {
    expect(DOCUMENT_TYPE_OPTIONS.map((option) => option.value)).toContain(DEFAULT_RUN_OPTIONS.documentType)
    expect(OCR_ENGINE_OPTIONS.map((option) => option.value)).toContain(DEFAULT_RUN_OPTIONS.ocrEngine)
    expect(OCR_QUALITY_OPTIONS.map((option) => option.value)).toContain(DEFAULT_RUN_OPTIONS.ocrQuality)
  })
})
