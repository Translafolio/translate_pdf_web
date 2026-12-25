import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiOk, spyApi } from '@support/queryWrapper'
import { renderWithRouter } from '@support/renderWithRouter'
import { SHELL_LABELS } from '@/shared/constants/shellLabels'
import type { Folder, Run, User } from '@/shared/models/api'
import { TooltipProvider } from '@/shared/components/ui/Tooltip'
import Rail from '@/shared/components/layout/Rail'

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

describe('Rail', () => {
  const rail = (panelExpanded: boolean | null, onTogglePanel = vi.fn()) =>
    inShell(<Rail panelExpanded={panelExpanded} panelId="panel" onTogglePanel={onTogglePanel} />)

  it('links the sections, and the translate page', async () => {
    await rail(true)
    const nav = screen.getByRole('navigation', { name: SHELL_LABELS.primaryNav })
    expect(within(nav).getByRole('link', { name: SHELL_LABELS.documents })).toHaveAttribute('href', '/documents')
    expect(within(nav).getByRole('link', { name: SHELL_LABELS.home })).toHaveAttribute('href', '/')
    for (const name of [SHELL_LABELS.storage, SHELL_LABELS.activity, SHELL_LABELS.models, SHELL_LABELS.tools, SHELL_LABELS.settings, SHELL_LABELS.translateDocument]) {
      expect(within(nav).getByRole('link', { name })).toBeInTheDocument()
    }
  })

  it('hides or shows an inline panel', async () => {
    const onToggle = vi.fn()
    const { unmount } = await rail(true, onToggle)
    const toggle = screen.getByRole('button', { name: SHELL_LABELS.hidePanel })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(toggle).toHaveAttribute('aria-controls', 'panel')
    await userEvent.click(toggle)
    expect(onToggle).toHaveBeenCalled()
    unmount()
    await rail(false)
    expect(screen.getByRole('button', { name: SHELL_LABELS.showPanel })).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens a panel that is a drawer', async () => {
    await rail(null)
    const toggle = screen.getByRole('button', { name: SHELL_LABELS.openPanel })
    expect(toggle).toHaveAttribute('aria-haspopup', 'dialog')
    expect(toggle).not.toHaveAttribute('aria-expanded')
    expect(toggle).not.toHaveAttribute('aria-controls')
  })
})
