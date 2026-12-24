import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiOk, spyApi } from '@support/queryWrapper'
import { renderWithRouter } from '@support/renderWithRouter'
import { SHELL_LABELS } from '@/shared/constants/shellLabels'
import type { Folder, Run, User } from '@/shared/models/api'
import { useSession } from '@/shared/stores/useSession'
import { TooltipProvider } from '@/shared/components/ui/Tooltip'
import AccountMenu from '@/shared/components/layout/AccountMenu'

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

describe('AccountMenu', () => {
  it('shows who is signed in, and opens the account settings', async () => {
    const { router } = await inShell(<AccountMenu />)
    await userEvent.click(screen.getByRole('button', { name: SHELL_LABELS.accountMenu }))
    expect(await screen.findByText('jose@example.com')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('menuitem', { name: SHELL_LABELS.accountSettings }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/settings/account'))
  })

  it('signs out', async () => {
    useSession.setState({ session: { expiresAt: '2030-01-01T00:00:00Z' } } as never)
    const end = spyApi('DELETE').mockReturnValue(apiOk(undefined))
    await inShell(<AccountMenu />)
    await userEvent.click(screen.getByRole('button', { name: SHELL_LABELS.accountMenu }))
    await userEvent.click(await screen.findByRole('menuitem', { name: SHELL_LABELS.signOut }))
    await waitFor(() => expect(end.mock.calls[0][0]).toBe('/sessions/current'))
  })

  it('has no name to show before the account arrives', async () => {
    mockApi({ me: null })
    await inShell(<AccountMenu />)
    await userEvent.click(screen.getByRole('button', { name: SHELL_LABELS.accountMenu }))
    expect(screen.queryByText('jose@example.com')).not.toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: SHELL_LABELS.signOut })).toBeInTheDocument()
  })
})
