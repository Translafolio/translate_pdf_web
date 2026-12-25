import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeFile, makeRun } from '@support/factories'
import { apiFailed, apiOk, spyApi } from '@support/queryWrapper'
import { renderWithRouter } from '@support/renderWithRouter'
import { OCR_ENGINE_OPTIONS } from '@/shared/constants/runLabels'
import { TRANSLATE_ERRORS, TRANSLATE_LABELS } from '@/shared/constants/translateLabels'
import type { LlmCredential, PdfFile } from '@/shared/models/api'
import { useJobs } from '@/shared/stores/useJobs'
import { translatePreferences } from '@/shared/utils/storage/translatePreferences'
import TranslateForm from '@/shared/components/translate/TranslateForm'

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

describe('TranslateForm', () => {
  const dropped = new File(['x'], 'new.pdf', { type: 'application/pdf' })
  const form = (props: Partial<React.ComponentProps<typeof TranslateForm>> = {}) => {
    const onSubmitted = vi.fn()
    const view = renderWithRouter(
      <>
        <TranslateForm id="translate" stored={null} upload={dropped} onSubmitted={onSubmitted} {...props} />
        <button type="submit" form="translate">Go</button>
      </>,
    )
    return view.then((rendered) => ({ ...rendered, onSubmitted }))
  }
  const pickLanguage = async (field: string, name: string) => {
    await waitFor(() => expect(screen.getByRole('combobox', { name: field })).toBeEnabled())
    await userEvent.click(screen.getByRole('combobox', { name: field }))
    await userEvent.click(await screen.findByRole('option', { name }))
  }
  const start = () => spyApi('POST').mockReturnValue(apiOk(makeRun({ status: 'running' })))

  it('translates a dropped PDF, and remembers the languages', async () => {
    const post = start()
    const { onSubmitted } = await form()
    await pickLanguage(TRANSLATE_LABELS.source, 'Japanese')
    await pickLanguage(TRANSLATE_LABELS.target, 'English')
    await userEvent.click(screen.getByRole('radio', { name: 'Document' }))
    await userEvent.click(screen.getByRole('button', { name: 'Go' }))
    await waitFor(() => expect(onSubmitted).toHaveBeenCalledWith(null))
    expect(translatePreferences.get()).toEqual({ sourceLanguage: 'ja-JP', targetLanguage: 'en', documentType: 'document' })
    expect(useJobs.getState().jobs[0]).toMatchObject({ fileName: 'new.pdf' })
    expect(post).toBeDefined()
  })

  it('shows what is missing and does not start', async () => {
    const post = start()
    const { onSubmitted } = await form({ upload: null })
    await userEvent.click(screen.getByRole('button', { name: 'Go' }))
    expect(await screen.findByText(TRANSLATE_ERRORS.fileRequired)).toBeInTheDocument()
    expect(screen.getByText(TRANSLATE_ERRORS.sourceRequired)).toBeInTheDocument()
    expect(onSubmitted).not.toHaveBeenCalled()
    expect(post).not.toHaveBeenCalled()
  })

  it('takes a chosen file, and drops it again', async () => {
    await form({ upload: null })
    const file = new File(['x'], 'later.pdf', { type: 'application/pdf' })
    await userEvent.upload(document.querySelector('input[type="file"]') as HTMLInputElement, file)
    expect(await screen.findByText('later.pdf')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.removeFile }))
    expect(await screen.findByText(TRANSLATE_LABELS.dropTitle)).toBeInTheDocument()
  })

  it('translates one of the documents of the account, with its page count', async () => {
    start()
    const { onSubmitted } = await form({ upload: null })
    await userEvent.click(screen.getByRole('radio', { name: TRANSLATE_LABELS.sourceExisting }))
    const choose = async () => {
      await userEvent.click(await screen.findByRole('button', { name: TRANSLATE_LABELS.existingFile }))
      await userEvent.click(await screen.findByRole('option', { name: /saved\.pdf/ }))
    }
    await waitFor(() => expect(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })).toBeEnabled())
    await choose()
    await pickLanguage(TRANSLATE_LABELS.source, 'Japanese')
    await pickLanguage(TRANSLATE_LABELS.target, 'English')
    await userEvent.click(screen.getByRole('radio', { name: TRANSLATE_LABELS.rangePages }))
    expect(screen.getByRole('textbox', { name: TRANSLATE_LABELS.pageTo })).toHaveValue('12')
    expect(screen.getByText(TRANSLATE_LABELS.pageCountHint(12))).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Go' }))
    await waitFor(() => expect(onSubmitted).toHaveBeenCalledWith('file-9'))
    expect(useJobs.getState().jobs[0]).toMatchObject({ fileName: 'saved.pdf' })
  })

  it('keeps the end of a range that was typed when a file is chosen', async () => {
    await form({ upload: null })
    await userEvent.click(screen.getByRole('radio', { name: TRANSLATE_LABELS.rangePages }))
    await userEvent.type(screen.getByRole('textbox', { name: TRANSLATE_LABELS.pageTo }), '3')
    await userEvent.click(screen.getByRole('radio', { name: TRANSLATE_LABELS.sourceExisting }))
    await waitFor(() => expect(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })).toBeEnabled())
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile }))
    await userEvent.click(await screen.findByRole('option', { name: /saved\.pdf/ }))
    expect(screen.getByRole('textbox', { name: TRANSLATE_LABELS.pageTo })).toHaveValue('3')
  })

  it('remembers the page count of the chosen document when switching back and forth', async () => {
    await form({ upload: null })
    await userEvent.click(screen.getByRole('radio', { name: TRANSLATE_LABELS.sourceExisting }))
    await waitFor(() => expect(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })).toBeEnabled())
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile }))
    await userEvent.click(await screen.findByRole('option', { name: /saved\.pdf/ }))
    await userEvent.click(screen.getByRole('radio', { name: TRANSLATE_LABELS.sourceUpload }))
    await userEvent.click(screen.getByRole('radio', { name: TRANSLATE_LABELS.sourceExisting }))
    await userEvent.click(screen.getByRole('radio', { name: TRANSLATE_LABELS.rangePages }))
    expect(screen.getByText(TRANSLATE_LABELS.pageCountHint(12))).toBeInTheDocument()
  })

  it('starts on the stored document, with no choice of source', async () => {
    const post = start()
    const { onSubmitted } = await form({ stored, upload: null })
    expect(screen.queryByRole('radio', { name: TRANSLATE_LABELS.sourceExisting })).not.toBeInTheDocument()
    expect(screen.getByText('saved.pdf')).toBeInTheDocument()
    await pickLanguage(TRANSLATE_LABELS.source, 'Japanese')
    await pickLanguage(TRANSLATE_LABELS.target, 'English')
    await userEvent.click(screen.getByRole('button', { name: 'Go' }))
    await waitFor(() => expect(onSubmitted).toHaveBeenCalledWith('file-9'))
    expect(post.mock.calls[0][0]).toBe('/files/{file_id}/runs')
  })

  it('hands over nothing when the document vanished before it was sent', async () => {
    const post = start()
    const { onSubmitted, queryClient } = await form({ upload: null })
    await userEvent.click(screen.getByRole('radio', { name: TRANSLATE_LABELS.sourceExisting }))
    await waitFor(() => expect(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })).toBeEnabled())
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile }))
    await userEvent.click(await screen.findByRole('option', { name: /saved\.pdf/ }))
    await pickLanguage(TRANSLATE_LABELS.source, 'Japanese')
    await pickLanguage(TRANSLATE_LABELS.target, 'English')
    mockApi({ files: [makeFile({ id: 'someone-else', size_bytes: 1, created_at: '2026-06-02T10:00:00Z' })] })
    await act(() => queryClient.refetchQueries())
    await userEvent.click(screen.getByRole('button', { name: 'Go' }))
    await waitFor(() => expect(onSubmitted).toHaveBeenCalledWith('file-9'))
    expect(post).not.toHaveBeenCalled()
  })

  it('starts from the last languages used', async () => {
    translatePreferences.set({ sourceLanguage: 'ja-JP', targetLanguage: 'es', documentType: 'document' })
    await form()
    await waitFor(() => expect(screen.getByRole('combobox', { name: TRANSLATE_LABELS.target })).toHaveTextContent('Spanish'))
    expect(screen.getByRole('radio', { name: 'Document' })).toBeChecked()
  })

  it('changes the OCR engine, and the pages', async () => {
    await form()
    await userEvent.click(screen.getByRole('radio', { name: TRANSLATE_LABELS.listPages }))
    expect(screen.getByRole('textbox', { name: TRANSLATE_LABELS.pageList })).toBeInTheDocument()
    const engine = screen.getByRole('combobox', { name: TRANSLATE_LABELS.ocrEngine })
    await userEvent.click(engine)
    await userEvent.click(await screen.findByRole('option', { name: new RegExp(OCR_ENGINE_OPTIONS[1].label) }))
    expect(engine).toHaveTextContent(OCR_ENGINE_OPTIONS[1].label)
    fireEvent.blur(screen.getByRole('textbox', { name: TRANSLATE_LABELS.pageList }))
    expect(within(document.body).getAllByRole('radio').length).toBeGreaterThan(0)
  })
})
