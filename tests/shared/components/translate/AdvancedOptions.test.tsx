import { render as rtlRender, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { useForm } from 'react-hook-form'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeFile } from '@support/factories'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'
import { TRANSLATE_LABELS } from '@/shared/constants/translateLabels'
import type { LlmCredential, PdfFile } from '@/shared/models/api'
import type { TranslateFormValues } from '@/shared/models/translateForm'
import { useJobs } from '@/shared/stores/useJobs'
import { translateFormDefaults } from '@/shared/utils/translateOptions'
import AdvancedOptions from '@/shared/components/translate/AdvancedOptions'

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

describe('AdvancedOptions', () => {
  const Harness = ({ customModel = false, ocrEngine = 'llm_ocr' as TranslateFormValues['ocrEngine'], credentialId = '' }) => {
    const { control, formState } = useForm<TranslateFormValues>({
      defaultValues: { ...translateFormDefaults({}, null), customModel, ocrEngine, credentialId },
    })
    return <AdvancedOptions control={control} errors={formState.errors} />
  }

  const render = (ui: ReactElement) => {
    const { wrapper } = createQueryWrapper()
    return rtlRender(ui, { wrapper })
  }

  it('is folded away, with the OCR quality and the cache switch inside', () => {
    render(<Harness />)
    expect(screen.getByText(TRANSLATE_LABELS.advanced).closest('details')).not.toHaveAttribute('open')
    expect(screen.getByRole('slider', { name: TRANSLATE_LABELS.ocrQuality })).toBeInTheDocument()
    expect(screen.getByRole('switch', { name: TRANSLATE_LABELS.noCache })).toBeInTheDocument()
    expect(screen.queryByRole('combobox', { name: TRANSLATE_LABELS.model })).not.toBeInTheDocument()
  })

  it('changes the quality and the cache setting', async () => {
    render(<Harness />)
    await userEvent.click(screen.getByRole('switch', { name: TRANSLATE_LABELS.noCache }))
    expect(screen.getByRole('switch', { name: TRANSLATE_LABELS.noCache })).toBeChecked()
    screen.getByRole('slider', { name: TRANSLATE_LABELS.ocrQuality }).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('slider', { name: TRANSLATE_LABELS.ocrQuality })).toHaveAttribute('aria-valuetext', 'Medium-high')
  })
})
