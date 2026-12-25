import { screen, waitFor } from '@testing-library/react'
import type { UseQueryResult } from '@tanstack/react-query'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeFile } from '@support/factories'
import { apiFailed, apiOk, spyApi } from '@support/queryWrapper'
import { renderWithRouter } from '@support/renderWithRouter'
import { TRANSLATE_LABELS } from '@/shared/constants/translateLabels'
import type { LlmCredential, LlmSettings, PdfFile } from '@/shared/models/api'
import { useJobs } from '@/shared/stores/useJobs'
import ModelSettingsNotice from '@/shared/components/translate/ModelSettingsNotice'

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

describe('ModelSettingsNotice', () => {
  const settings = (changes: Partial<UseQueryResult<LlmSettings | null>>) => changes as UseQueryResult<LlmSettings | null>

  it('asks to choose the models first when none are saved', async () => {
    await renderWithRouter(<ModelSettingsNotice settings={settings({ isError: false, data: null })}>Why</ModelSettingsNotice>)
    expect(screen.getByText(TRANSLATE_LABELS.settingsTitle)).toBeInTheDocument()
    expect(screen.getByText('Why')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: TRANSLATE_LABELS.settingsLink })).toHaveAttribute('href', '/models')
  })

  it('says it could not check, and says nothing once they are saved', async () => {
    const { container, rerender } = await renderWithRouter(<ModelSettingsNotice settings={settings({ isError: true })}>Why</ModelSettingsNotice>)
    expect(screen.getByText(TRANSLATE_LABELS.settingsFailed)).toBeInTheDocument()
    rerender(<ModelSettingsNotice settings={settings({ isError: false, data: {} as LlmSettings })}>Why</ModelSettingsNotice>)
    await waitFor(() => expect(screen.queryByText(TRANSLATE_LABELS.settingsFailed)).not.toBeInTheDocument())
    expect(container).toBeEmptyDOMElement()
  })
})
