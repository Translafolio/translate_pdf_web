import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeFile } from '@support/factories'
import { apiFailed, apiOk, spyApi } from '@support/queryWrapper'
import { TRANSLATE_LABELS } from '@/shared/constants/translateLabels'
import type { LlmCredential, PdfFile } from '@/shared/models/api'
import { useJobs } from '@/shared/stores/useJobs'
import FileField from '@/shared/components/translate/FileField'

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

describe('FileField', () => {
  it('shows a stored file, which cannot be changed', () => {
    render(<FileField stored={stored} upload={null} onUploadChange={vi.fn()} />)
    expect(screen.getByText('saved.pdf')).toBeInTheDocument()
    expect(screen.getByText(/12 pages · 2/)).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('takes a dropped file, and lets it be removed', async () => {
    const onUploadChange = vi.fn()
    const { container, rerender } = render(<FileField stored={null} upload={null} onUploadChange={onUploadChange} />)
    const file = new File(['x'], 'new.pdf', { type: 'application/pdf' })
    await userEvent.upload(container.querySelector('input') as HTMLInputElement, file)
    expect(onUploadChange).toHaveBeenCalledWith(file)
    rerender(<FileField stored={null} upload={file} onUploadChange={onUploadChange} />)
    expect(screen.getByText('new.pdf')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: TRANSLATE_LABELS.removeFile }))
    expect(onUploadChange).toHaveBeenLastCalledWith(null)
  })

  it('shows what is wrong with the file, and what else the dropzone takes', () => {
    const file = new File(['x'], 'bad.txt')
    const { rerender } = render(<FileField stored={null} upload={file} onUploadChange={vi.fn()} error="Only PDF files can be translated." />)
    expect(screen.getByRole('alert')).toHaveTextContent('Only PDF')
    rerender(<FileField stored={null} upload={null} onUploadChange={vi.fn()} drop={{ title: 'Drop images', hint: 'PNG', accept: 'image/png' }} />)
    expect(screen.getByText('Drop images')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
