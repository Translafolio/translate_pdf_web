import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiOk, spyApi } from '@support/queryWrapper'
import { renderWithRouter } from '@support/renderWithRouter'
import { SHELL_LABELS } from '@/shared/constants/shellLabels'
import type { Folder, Run, User } from '@/shared/models/api'
import { TooltipProvider } from '@/shared/components/ui/Tooltip'
import TopBar from '@/shared/components/layout/TopBar'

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

const inShell = (ui: ReactElement, url = '/') => renderWithRouter(<TooltipProvider>{ui}</TooltipProvider>, url)

beforeEach(() => {
  for (const key of Object.keys(media)) delete media[key]
  localStorage.clear()
  mockApi()
})

describe('TopBar', () => {
  const search = () => screen.getByRole('searchbox', { name: SHELL_LABELS.search })

  it('opens the documents page with what was typed', async () => {
    const { router } = await inShell(<TopBar />)
    await userEvent.type(search(), '  manga {Enter}')
    await waitFor(() => expect(router.state.location.pathname).toBe('/documents'))
    expect(router.state.location.search).toEqual({ q: 'manga' })
    // On the documents page the field shows the search it filters by.
    expect(search()).toHaveValue('manga')
  })

  it('opens the documents page with no search for an empty field', async () => {
    const { router } = await inShell(<TopBar />)
    await userEvent.type(search(), '{Enter}')
    await waitFor(() => expect(router.state.location.pathname).toBe('/documents'))
    expect(router.state.location.search).toEqual({})
  })

  it('filters live on the documents page, keeping the other filters', async () => {
    const { router } = await inShell(<TopBar />, '/documents?q=abc&status=failed')
    expect(search()).toHaveValue('abc')
    await userEvent.type(search(), 'd')
    await waitFor(() => expect(router.state.location.search).toEqual({ q: 'abcd', status: 'failed' }))
    await userEvent.clear(search())
    await waitFor(() => expect(router.state.location.search).toEqual({ status: 'failed' }))
    await userEvent.type(search(), 'x{Enter}')
    await waitFor(() => expect(router.state.location.search).toEqual({ q: 'x', status: 'failed' }))
  })

  it('shows an empty field on a documents page without a search', async () => {
    await inShell(<TopBar />, '/documents')
    expect(search()).toHaveValue('')
  })

  it('names the shortcut for the platform, and focuses the field on it', async () => {
    const agent = vi.spyOn(navigator, 'userAgent', 'get')
    agent.mockReturnValue('Mozilla/5.0 (Macintosh; Intel Mac OS X)')
    const { unmount } = await inShell(<TopBar />)
    expect(screen.getByText('⌘K')).toBeInTheDocument()
    unmount()
    agent.mockReturnValue('Mozilla/5.0 (X11; Linux x86_64)')
    await inShell(<TopBar />)
    expect(screen.getByText('Ctrl K')).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true })
    expect(search()).toHaveFocus()
  })

  it('has a menu button only where the rail is gone', async () => {
    const onOpenMenu = vi.fn()
    const { unmount } = await inShell(<TopBar />)
    expect(screen.queryByRole('button', { name: SHELL_LABELS.openMenu })).not.toBeInTheDocument()
    unmount()
    await inShell(<TopBar onOpenMenu={onOpenMenu} />)
    await userEvent.click(screen.getByRole('button', { name: SHELL_LABELS.openMenu }))
    expect(onOpenMenu).toHaveBeenCalled()
  })
})
