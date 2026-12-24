import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeFile } from '@support/factories'
import { apiFailed, apiOk, spyApi } from '@support/queryWrapper'
import { renderWithRouter } from '@support/renderWithRouter'
import { TRANSLATE_LABELS } from '@/shared/constants/translateLabels'
import type { LlmCredential, PdfFile } from '@/shared/models/api'
import { useJobs } from '@/shared/stores/useJobs'
import LanguagePairField from '@/shared/components/translate/LanguagePairField'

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

describe('LanguagePairField', () => {
  const field = (props: Partial<React.ComponentProps<typeof LanguagePairField>> = {}) =>
    renderWithRouter(<LanguagePairField source="ja-JP" target="en" onSourceChange={vi.fn()} onTargetChange={vi.fn()} {...props} />)
  const select = (name: string) => screen.getByRole('combobox', { name })

  it('shows the chosen languages, and changes either', async () => {
    const onSourceChange = vi.fn()
    const onTargetChange = vi.fn()
    await field({ onSourceChange, onTargetChange })
    await waitFor(() => expect(select(TRANSLATE_LABELS.source)).toHaveTextContent('Japanese'))
    expect(select(TRANSLATE_LABELS.target)).toHaveTextContent('English')
    await userEvent.click(select(TRANSLATE_LABELS.source))
    await userEvent.click(await screen.findByRole('option', { name: 'Spanish' }))
    expect(onSourceChange).toHaveBeenCalledWith('es')
    await userEvent.click(select(TRANSLATE_LABELS.target))
    await userEvent.click(await screen.findByRole('option', { name: 'Japanese' }))
    expect(onTargetChange).toHaveBeenCalledWith('ja-JP')
  })

  it('swaps the two, unless neither is chosen', async () => {
    const onSourceChange = vi.fn()
    const onTargetChange = vi.fn()
    const { unmount } = await field({ onSourceChange, onTargetChange })
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.swap }))
    expect(onSourceChange).toHaveBeenCalledWith('en')
    expect(onTargetChange).toHaveBeenCalledWith('ja-JP')
    unmount()
    await field({ source: '', target: '' })
    expect(screen.getByRole('button', { name: TRANSLATE_LABELS.swap })).toBeDisabled()
  })

  it('shows a placeholder for a code that is not known, and the errors', async () => {
    await field({ source: 'xx', target: '', sourceError: 'Choose the language of the document.', targetError: 'Choose the language to translate into.' })
    await waitFor(() => expect(select(TRANSLATE_LABELS.source)).toHaveTextContent(TRANSLATE_LABELS.languagePlaceholder))
    expect(screen.getByText('Choose the language of the document.')).toBeInTheDocument()
    expect(screen.getByText('Choose the language to translate into.')).toBeInTheDocument()
  })

  it('says it is loading the languages', async () => {
    spyApi('GET').mockReturnValue(new Promise(() => undefined))
    await field()
    expect(select(TRANSLATE_LABELS.source)).toHaveTextContent(TRANSLATE_LABELS.languagesLoading)
    expect(select(TRANSLATE_LABELS.source)).toBeDisabled()
  })

  it('says it could not load them, and tries again', async () => {
    const get = spyApi('GET').mockReturnValueOnce(apiFailed(500)).mockReturnValue(apiOk(languages))
    await field()
    expect(await screen.findByText(TRANSLATE_LABELS.languagesFailed)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.retry }))
    await waitFor(() => expect(select(TRANSLATE_LABELS.source)).toHaveTextContent('Japanese'))
    expect(get).toHaveBeenCalledTimes(2)
  })
})
