import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeFile } from '@support/factories'
import { apiFailed, apiOk, spyApi } from '@support/queryWrapper'
import { TRANSLATE_LABELS } from '@/shared/constants/translateLabels'
import type { LlmCredential, PdfFile } from '@/shared/models/api'
import { useJobs } from '@/shared/stores/useJobs'
import PagesField from '@/shared/components/translate/PagesField'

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

describe('PagesField', () => {
  const inputs = {
    pageFrom: { name: 'pageFrom', onChange: vi.fn(), onBlur: vi.fn(), ref: vi.fn() },
    pageTo: { name: 'pageTo', onChange: vi.fn(), onBlur: vi.fn(), ref: vi.fn() },
    pageList: { name: 'pageList', onChange: vi.fn(), onBlur: vi.fn(), ref: vi.fn() },
  }
  const field = (props: Partial<React.ComponentProps<typeof PagesField>> = {}) =>
    render(<PagesField mode="all" onModeChange={vi.fn()} pageCount={null} inputs={inputs} errors={{}} {...props} />)

  it('changes between all, a range and a list', async () => {
    const onModeChange = vi.fn()
    field({ onModeChange })
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: TRANSLATE_LABELS.rangePages }))
    expect(onModeChange).toHaveBeenCalledWith('range')
  })

  it('asks for the first and last page, with the page count when it is known', () => {
    const { rerender } = field({ mode: 'range', pageCount: 12, errors: { pageFrom: { message: 'Enter the first page.' }, pageTo: { message: 'Enter the last page.' } } })
    expect(screen.getByRole('textbox', { name: TRANSLATE_LABELS.pageTo })).toHaveAttribute('placeholder', '12')
    expect(screen.getByText(TRANSLATE_LABELS.pageCountHint(12))).toBeInTheDocument()
    expect(screen.getByText('Enter the first page.')).toBeInTheDocument()
    rerender(<PagesField mode="range" onModeChange={vi.fn()} pageCount={null} inputs={inputs} errors={{}} />)
    expect(screen.getByRole('textbox', { name: TRANSLATE_LABELS.pageTo })).not.toHaveAttribute('placeholder')
    expect(screen.queryByText(/The document has/)).not.toBeInTheDocument()
  })

  it('asks for a list of pages, with the page count when it is known', () => {
    const { rerender } = field({ mode: 'list', pageCount: 1, errors: { pageList: { message: 'Enter the page numbers.' } } })
    expect(screen.getByRole('textbox', { name: TRANSLATE_LABELS.pageList })).toHaveAccessibleDescription(`${TRANSLATE_LABELS.pageListHint} ${TRANSLATE_LABELS.pageCountHint(1)} Enter the page numbers.`)
    rerender(<PagesField mode="list" onModeChange={vi.fn()} pageCount={null} inputs={inputs} errors={{}} />)
    expect(screen.getByRole('textbox', { name: TRANSLATE_LABELS.pageList })).toHaveAccessibleDescription(TRANSLATE_LABELS.pageListHint)
  })
})
