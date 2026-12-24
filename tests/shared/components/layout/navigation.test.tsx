import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiOk, spyApi } from '@support/queryWrapper'
import { SHELL_LABELS } from '@/shared/constants/shellLabels'
import type { Folder, Run, User } from '@/shared/models/api'
import { SECTION_TITLES, sectionForPath } from '@/shared/components/layout/navigation'

const media: Record<string, boolean> = {}

vi.mock('@/shared/hooks/useMediaQuery', () => ({ useMediaQuery: (query: string) => media[query] ?? false }))

vi.mock('@/shared/hooks/useImportLocalFolders', () => ({ useImportLocalFolders: () => undefined }))

vi.mock('@/shared/components/jobs/JobsHost', () => ({ default: () => <div data-testid="jobs-host" /> }))

const user = { id: 'user-1', username: 'jose', email: 'jose@example.com' } as User

const folders = [{ id: 'f1', name: 'Alpha', file_count: 1 }] as Folder[]

/** Answers the calls the shell makes. */
const mockApi = ({ me = user as User | null, runs = [] as Run[] } = {}) =>
  spyApi('GET').mockImplementation((path, init) => {
    if (path === '/users/me') return me ? apiOk(me) : new Promise(() => undefined)
    if (path === '/folders') return apiOk(folders)
    if (path === '/runs') return apiOk({ items: runs, next_cursor: null })
    return apiOk({ id: init.params.path.file_id, name: 'book.pdf' })
  })

beforeEach(() => {
  for (const key of Object.keys(media)) delete media[key]
  localStorage.clear()
  mockApi()
})

describe('navigation', () => {
  it('puts each path in the section of its first segment', () => {
    expect(sectionForPath('/')).toBe('home')
    expect(sectionForPath('')).toBe('home')
    expect(sectionForPath('/unknown')).toBe('home')
    expect(sectionForPath('/documents/abc')).toBe('documents')
    expect(sectionForPath('/storage')).toBe('documents')
    expect(sectionForPath('/translate')).toBe('documents')
    expect(sectionForPath('/activity')).toBe('activity')
    expect(sectionForPath('/models')).toBe('models')
    expect(sectionForPath('/tools/ocr')).toBe('tools')
    expect(sectionForPath('/settings/account')).toBe('settings')
    expect(SECTION_TITLES.tools).toBe(SHELL_LABELS.tools)
  })
})
