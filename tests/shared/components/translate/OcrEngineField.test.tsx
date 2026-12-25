import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeFile } from '@support/factories'
import { apiFailed, apiOk, spyApi } from '@support/queryWrapper'
import { OCR_ENGINE_OPTIONS } from '@/shared/constants/runLabels'
import { TRANSLATE_LABELS } from '@/shared/constants/translateLabels'
import type { LlmCredential, PdfFile } from '@/shared/models/api'
import { useJobs } from '@/shared/stores/useJobs'
import OcrEngineField from '@/shared/components/translate/OcrEngineField'

const languages = [{ code: 'ja-JP', name: 'Japanese' }, { code: 'en', name: 'English' }, { code: 'es', name: 'Spanish' }]

const credentials = [{ id: 'cred-1', name: 'Work key', provider: 'openai' }] as LlmCredential[]

const stored = makeFile({ id: 'file-9', name: 'saved.pdf', page_count: 12, size_bytes: 2048, created_at: '2026-06-01T10:00:00Z' })

type Answers = { languages?: unknown; files?: PdfFile[] | 'error'; credentials?: LlmCredential[] | 'error' }

const mockApi = ({ languages: langs = languages, files = [stored], credentials: creds = credentials }: Answers = {}) =>
  spyApi('GET').mockImplementation((path) => {
    switch (path) {
      case '/languages':
        return apiOk(langs)
      case '/files':
        return files === 'error' ? apiFailed(500) : apiOk({ items: files, next_cursor: null })
      case '/llm-credentials':
        return creds === 'error' ? apiFailed(500) : apiOk(creds)
      case '/llm-models':
        return apiOk([])
      default:
        return apiOk(null)
    }
  })

beforeEach(() => {
  localStorage.clear()
  useJobs.getState().reset()
  mockApi()
})

describe('OcrEngineField', () => {
  it('describes the engine, and changes it', async () => {
    const onValueChange = vi.fn()
    render(<OcrEngineField value="llm_ocr" onValueChange={onValueChange} />)
    const select = screen.getByRole('combobox', { name: TRANSLATE_LABELS.ocrEngine })
    expect(select).toHaveAccessibleDescription(OCR_ENGINE_OPTIONS[0].description)
    await userEvent.click(select)
    await userEvent.click(await screen.findByRole('option', { name: new RegExp(OCR_ENGINE_OPTIONS[1].label) }))
    expect(onValueChange).toHaveBeenCalledWith(OCR_ENGINE_OPTIONS[1].value)
  })
})
