import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { UseQueryResult } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeFile } from '@support/factories'
import { apiFailed, apiOk, spyApi } from '@support/queryWrapper'
import { TRANSLATE_LABELS } from '@/shared/constants/translateLabels'
import type { LlmCredential, PdfFile } from '@/shared/models/api'
import { useJobs } from '@/shared/stores/useJobs'
import ExistingFileField from '@/shared/components/translate/ExistingFileField'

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

describe('ExistingFileField', () => {
  const result = (changes: Partial<UseQueryResult<PdfFile[]>>) => changes as UseQueryResult<PdfFile[]>
  const field = (files: UseQueryResult<PdfFile[]>, props: Partial<React.ComponentProps<typeof ExistingFileField>> = {}) =>
    render(<ExistingFileField files={files} fileId="" onFileChange={vi.fn()} {...props} />)

  it('says it could not load, and tries again', async () => {
    const refetch = vi.fn()
    field(result({ isError: true, refetch }))
    expect(screen.getByText(TRANSLATE_LABELS.existingFailed)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.retry }))
    expect(refetch).toHaveBeenCalled()
  })

  it('says there are no documents', () => {
    field(result({ isError: false, isSuccess: true, data: [] }))
    expect(screen.getByText(TRANSLATE_LABELS.existingEmpty)).toBeInTheDocument()
  })

  it('shows that it is loading', () => {
    field(result({ isError: false, isSuccess: false, isPending: true, data: undefined }))
    const select = screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })
    expect(select).toBeDisabled()
    expect(select).toHaveTextContent(TRANSLATE_LABELS.existingLoading)
  })

  it('picks a document and describes the chosen one', async () => {
    const onFileChange = vi.fn()
    const files = result({ isError: false, isSuccess: true, isPending: false, data: [stored, makeFile({ id: 'other', name: 'other.pdf', size_bytes: 1, created_at: '2026-06-02T10:00:00Z' })] })
    const { rerender } = field(files, { onFileChange, error: 'Choose one of your documents.' })
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile }))
    await userEvent.click(await screen.findByRole('option', { name: /saved\.pdf/ }))
    expect(onFileChange).toHaveBeenCalledWith(stored)
    rerender(<ExistingFileField files={files} fileId="file-9" onFileChange={onFileChange} />)
    expect(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })).toHaveTextContent('saved.pdf')
    expect(screen.getByRole('button', { name: TRANSLATE_LABELS.existingFile })).toHaveAccessibleDescription(/12 pages/)
  })
})
