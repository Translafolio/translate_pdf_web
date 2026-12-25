import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiOk, spyApi } from '@support/queryWrapper'
import type { Folder, Run, User } from '@/shared/models/api'
import PageHeader from '@/shared/components/layout/PageHeader'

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

describe('PageHeader', () => {
  it('shows a title, with a description and actions when there are some', () => {
    const { rerender } = render(<PageHeader title="Documents" description="All of them" actions={<button>New</button>} />)
    expect(screen.getByRole('heading', { level: 1, name: 'Documents' })).toBeInTheDocument()
    expect(screen.getByText('All of them')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'New' })).toBeInTheDocument()
    rerender(<PageHeader title="Documents" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
