import { render as rtlRender, screen, waitFor } from '@testing-library/react'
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
import RunModelFields from '@/shared/components/translate/RunModelFields'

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

describe('RunModelFields', () => {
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

  it('asks for a credential and a model for this run only', async () => {
    render(<Harness />)
    await userEvent.click(screen.getByRole('switch', { name: TRANSLATE_LABELS.customModel }))
    const credential = await screen.findByRole('combobox', { name: TRANSLATE_LABELS.credential })
    await waitFor(() => expect(credential).toBeEnabled())
    await userEvent.click(credential)
    await userEvent.click(await screen.findByRole('option', { name: 'Work key' }))
    expect(credential).toHaveTextContent('Work key')
    expect(screen.getByRole('combobox', { name: TRANSLATE_LABELS.model })).toBeInTheDocument()
  })

  it('shows the chosen credential, and that credentials could not load', async () => {
    const { unmount } = render(<Harness customModel credentialId="cred-1" ocrEngine="rapidocr" />)
    await waitFor(() => expect(screen.getByRole('combobox', { name: TRANSLATE_LABELS.credential })).toHaveTextContent('Work key'))
    unmount()
    mockApi({ credentials: 'error' })
    render(<Harness customModel />)
    expect(await screen.findByText(TRANSLATE_LABELS.credentialsFailed)).toBeInTheDocument()
  })

  it('shows the errors of the model fields', () => {
    const Errors = () => {
      const { control } = useForm<TranslateFormValues>({ defaultValues: { ...translateFormDefaults({}, null), customModel: true } })
      return <RunModelFields control={control} errors={{ credentialId: { type: 'custom', message: 'Choose a credential.' }, model: { type: 'custom', message: 'Enter the model name.' } }} />
    }
    render(<Errors />)
    expect(screen.getByText('Choose a credential.')).toBeInTheDocument()
    expect(screen.getByText('Enter the model name.')).toBeInTheDocument()
  })
})
