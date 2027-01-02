import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeRun } from '@support/factories'
import { apiOk, spyApi } from '@support/queryWrapper'
import { renderWithRouter } from '@support/renderWithRouter'
import { ACTIVITY_LABELS } from '@/shared/constants/activityLabels'
import { SHELL_LABELS } from '@/shared/constants/shellLabels'
import type { Folder, Run, User } from '@/shared/models/api'
import { notificationsSeen } from '@/shared/utils/storage/notificationsSeen'
import { TooltipProvider } from '@/shared/components/ui/Tooltip'
import NotificationsButton from '@/shared/components/layout/NotificationsButton'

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

describe('NotificationsButton', () => {
  const finished = (id: string, at: string) => makeRun({ id, status: 'completed', finished_at: at })
  const bell = () => screen.getByRole('button', { name: new RegExp(SHELL_LABELS.notifications) })

  it('says everything is read when nothing finished', async () => {
    await inShell(<NotificationsButton />)
    expect(bell()).toHaveAttribute('data-new', 'false')
    await userEvent.click(bell())
    expect(await screen.findByText(ACTIVITY_LABELS.notificationsEmptyText)).toBeInTheDocument()
  })

  it('marks finished runs since it was last opened, and clears the mark when opened', async () => {
    mockApi({ runs: [finished('a', '2026-06-01T10:00:00Z')] })
    await inShell(<NotificationsButton />)
    await waitFor(() => expect(bell()).toHaveAttribute('data-new', 'true'))
    expect(bell()).toHaveAccessibleName(`${SHELL_LABELS.notifications} · ${ACTIVITY_LABELS.notificationsNew}`)
    await userEvent.click(bell())
    expect(await screen.findAllByRole('link', { name: 'book.pdf' })).toHaveLength(1)
    expect(bell()).toHaveAttribute('data-new', 'false')
    expect(notificationsSeen.get('user-1')).toBeGreaterThan(0)
  })

  it('shows no mark for runs seen before, and at most eight runs', async () => {
    notificationsSeen.set('user-1', Date.parse('2030-01-01T00:00:00Z'))
    const runs = Array.from({ length: 10 }, (_, index) =>
      finished(`r${index}`, `2026-06-0${(index % 9) + 1}T10:00:00Z`),
    )
    mockApi({ runs })
    await inShell(<NotificationsButton />)
    expect(bell()).toHaveAttribute('data-new', 'false')
    await userEvent.click(bell())
    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(8))
  })

  it('clears all pages for this account and keeps later events', async () => {
    mockApi({ runs: [finished('x', '2026-03-01T10:00:00Z')] })
    const view = await inShell(<NotificationsButton />)
    await userEvent.click(bell())
    await userEvent.click(await screen.findByText('Clear all'))
    expect(screen.getByText(ACTIVITY_LABELS.notificationsEmptyText)).toBeVisible()
    view.unmount()
    mockApi({ runs: [finished('x', '2026-03-01T10:00:00Z'), finished('y', '2026-03-01T10:00:01Z')] })
    await inShell(<NotificationsButton />)
    await userEvent.click(bell())
    expect(await screen.findAllByRole('listitem')).toHaveLength(1)
  })
  it('closes when a link in it is followed', async () => {
    mockApi({ runs: [finished('a', '2026-06-01T10:00:00Z')] })
    await inShell(<NotificationsButton />)
    await userEvent.click(bell())
    await userEvent.click((await screen.findAllByRole('link', { name: 'book.pdf' }))[0])
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('opens before the account is known, without noting the time', async () => {
    mockApi({ me: null })
    await inShell(<NotificationsButton />)
    await userEvent.click(bell())
    expect(screen.getByRole('dialog', { name: SHELL_LABELS.notifications })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})
