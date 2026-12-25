import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { apiOk, spyApi } from '@support/queryWrapper'
import { renderWithRouter } from '@support/renderWithRouter'
import { SHELL_LABELS } from '@/shared/constants/shellLabels'
import type { Folder, Run, User } from '@/shared/models/api'
import { TooltipProvider } from '@/shared/components/ui/Tooltip'
import ContextPanelContent from '@/shared/components/layout/ContextPanelContent'
import { type ShellSection } from '@/shared/components/layout/navigation'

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

describe('ContextPanelContent', () => {
  const links = async (section: ShellSection, onNavigate?: () => void) => {
    await inShell(<ContextPanelContent section={section} onNavigate={onNavigate} />)
    return screen.getAllByRole('link').map((link) => link.getAttribute('href'))
  }

  it('lists the library and the folders for documents', async () => {
    const onNavigate = vi.fn()
    const hrefs = await links('documents', onNavigate)
    expect(hrefs).toEqual(expect.arrayContaining(['/documents', '/documents?status=translated', '/documents?status=running', '/documents?status=failed', '/storage']))
    await userEvent.click(screen.getByRole('link', { name: SHELL_LABELS.storage }))
    expect(onNavigate).toHaveBeenCalled()
    expect(await screen.findByRole('link', { name: /Alpha/ })).toBeInTheDocument()
  })

  it('lists shortcuts and the folders for home', async () => {
    const hrefs = await links('home')
    expect(hrefs).toEqual(expect.arrayContaining(['/documents', '/activity', '/storage', '/models']))
    expect(await screen.findByRole('link', { name: /Alpha/ })).toBeInTheDocument()
  })

  it.each([
    ['activity', ['/activity', '/activity?status=running', '/activity?status=failed']],
    ['tools', ['/translate', '/tools/ocr', '/tools/images-to-pdf', '/tools/pdf']],
    ['models', ['/models#credentials', '/models#routing']],
    ['settings', ['/settings/account']],
  ] as const)('lists the places of %s', async (section, expected) => {
    expect(await links(section)).toEqual(expected)
  })
})
