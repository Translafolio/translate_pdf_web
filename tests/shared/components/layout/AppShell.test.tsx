import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiOk, spyApi } from '@support/queryWrapper'
import { renderWithRouter } from '@support/renderWithRouter'
import { SHELL_LABELS } from '@/shared/constants/shellLabels'
import type { Folder, Run, User } from '@/shared/models/api'
import { shellPreferences } from '@/shared/utils/storage/shellPreferences'
import { TooltipProvider } from '@/shared/components/ui/Tooltip'
import AppShell from '@/shared/components/layout/AppShell'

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

describe('AppShell', () => {
  const WIDE = '(min-width: 1280px)'
  const NARROW = '(max-width: 767px)'

  it('shows the panel beside the rail on wide screens, and remembers hiding it', async () => {
    media[WIDE] = true
    await inShell(<AppShell />, '/documents')
    expect(screen.getByRole('complementary', { name: SHELL_LABELS.sectionNav })).toHaveTextContent(SHELL_LABELS.documents)
    expect(screen.getByTestId('jobs-host')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: SHELL_LABELS.skipToContent })).toHaveAttribute('href', '#main-content')
    await userEvent.click(screen.getByRole('button', { name: SHELL_LABELS.hidePanel }))
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    expect(shellPreferences.isContextPanelOpen()).toBe(false)
    await userEvent.click(screen.getByRole('button', { name: SHELL_LABELS.showPanel }))
    expect(screen.getByRole('complementary')).toBeInTheDocument()
    expect(shellPreferences.isContextPanelOpen()).toBe(true)
  })

  it('starts with the panel hidden when it was hidden before', async () => {
    media[WIDE] = true
    shellPreferences.setContextPanelOpen(false)
    await inShell(<AppShell />)
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
  })

  it('opens the panel as a drawer on medium screens, and closes it when a link is followed', async () => {
    await inShell(<AppShell />, '/settings')
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: SHELL_LABELS.primaryNav })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: SHELL_LABELS.openPanel }))
    const drawer = screen.getByRole('dialog', { name: SHELL_LABELS.settings })
    await userEvent.click(within(drawer).getByRole('link', { name: SHELL_LABELS.account }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('swaps the rail for tabs on narrow screens, with the panel behind a menu button', async () => {
    media[NARROW] = true
    await inShell(<AppShell />)
    expect(screen.getAllByRole('navigation', { name: SHELL_LABELS.primaryNav })).toHaveLength(1)
    expect(screen.queryByRole('button', { name: SHELL_LABELS.openPanel })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: SHELL_LABELS.openMenu }))
    expect(screen.getByRole('dialog', { name: SHELL_LABELS.home })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})
