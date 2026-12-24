import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { renderWithRouter } from '@support/renderWithRouter'
import { FOLDER_LABELS } from '@/shared/constants/folderLabels'
import type { Folder } from '@/shared/models/api'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'
import * as folderApi from '@/shared/utils/api/folders'
import FolderList from '@/shared/components/folders/FolderList'

const folder = (id: string, name: string, count = 0) => ({ id, name, file_count: count }) as Folder

const alpha = folder('f1', 'Alpha', 2)

const beta = folder('f2', 'Beta', 1)

let listFolders: MockInstance<typeof folderApi.listFolders>

beforeEach(() => {
  listFolders = vi.spyOn(folderApi, 'listFolders').mockResolvedValue([alpha, beta])
  useMoveToFolder.getState().close()
})

describe('FolderList', () => {
  const list = (props: Partial<React.ComponentProps<typeof FolderList>> = {}) =>
    renderWithRouter(<FolderList onRename={vi.fn()} onDelete={vi.fn()} {...props} />)

  it('links each folder, with its count for screen readers, then the unsorted ones', async () => {
    const onNavigate = vi.fn()
    await list({ onNavigate })
    const link = await screen.findByRole('link', { name: /Alpha/ })
    expect(link).toHaveAttribute('href', '/documents?folder=f1')
    expect(link).toHaveTextContent('2 documents')
    expect(screen.getByRole('link', { name: /Beta/ })).toHaveTextContent('1 document')
    expect(screen.getByRole('link', { name: FOLDER_LABELS.unsorted })).toHaveAttribute('href', '/documents?folder=unsorted')
    await userEvent.click(link)
    expect(onNavigate).toHaveBeenCalled()
  })

  it('renames and deletes from the menu of a folder', async () => {
    const onRename = vi.fn()
    const onDelete = vi.fn()
    await list({ onRename, onDelete })
    await userEvent.click(await screen.findByRole('button', { name: FOLDER_LABELS.actionsFor('Alpha') }))
    await userEvent.click(screen.getByRole('menuitem', { name: FOLDER_LABELS.rename }))
    expect(onRename).toHaveBeenCalledWith(alpha)
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.actionsFor('Beta') }))
    await userEvent.click(screen.getByRole('menuitem', { name: FOLDER_LABELS.delete }))
    expect(onDelete).toHaveBeenCalledWith(beta)
  })

  it('shows that it is loading, then says there are no folders', async () => {
    let arrive!: (folders: Folder[]) => void
    listFolders.mockReturnValue(new Promise((resolve) => { arrive = resolve }))
    await list()
    expect(screen.getByLabelText(FOLDER_LABELS.loading)).toHaveAttribute('aria-busy', 'true')
    arrive([])
    expect(await screen.findByText(FOLDER_LABELS.empty)).toBeInTheDocument()
  })

  it('says it could not load, and tries again', async () => {
    listFolders.mockRejectedValueOnce(new TypeError('offline'))
    await list()
    expect(await screen.findByRole('alert')).toHaveTextContent(FOLDER_LABELS.loadFailed)
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.retry }))
    expect(await screen.findByRole('link', { name: /Alpha/ })).toBeInTheDocument()
  })
})
