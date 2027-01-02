import { createEvent, fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { makeFile } from '@support/factories'
import { renderWithRouter } from '@support/renderWithRouter'
import { FOLDER_LABELS } from '@/shared/constants/folderLabels'
import type { Folder } from '@/shared/models/api'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'
import * as folderApi from '@/shared/utils/api/folders'
import { FILE_DRAG_TYPE } from '@/shared/utils/files/fileDrag'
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
    expect(screen.getByRole('link', { name: FOLDER_LABELS.unsorted })).toHaveAttribute(
      'href',
      '/documents?folder=unsorted',
    )
    await userEvent.click(link)
    expect(onNavigate).toHaveBeenCalled()
  })

  it('keeps unsorted available while paging through folders', async () => {
    listFolders.mockResolvedValue(Array.from({ length: 11 }, (_, i) => folder(String(i), `Books ${i}`)))
    await list()
    await userEvent.click(await screen.findByRole('button', { name: 'Next' }))
    expect(screen.getByRole('link', { name: /Books 10/ })).toBeVisible()
    expect(screen.getByRole('link', { name: FOLDER_LABELS.unsorted })).toBeVisible()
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
    listFolders.mockReturnValue(
      new Promise((resolve) => {
        arrive = resolve
      }),
    )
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

  it('accepts a dragged document, keeps the highlight while inside, and moves it to a folder', async () => {
    const move = vi.spyOn(folderApi, 'moveFile').mockResolvedValue({ ...makeFile({ id: 'doc', folder_id: 'f2' }) })
    await list()
    const row = (await screen.findByRole('link', { name: /Beta/ })).closest('li')!
    const link = screen.getByRole('link', { name: /Beta/ })
    const dataTransfer = {
      types: [FILE_DRAG_TYPE],
      getData: () => JSON.stringify({ id: 'doc', folderId: 'f1' }),
      dropEffect: 'none',
    }

    fireEvent.dragEnter(row, { dataTransfer })
    expect(row).toHaveAttribute('data-drop-target', 'true')
    fireEvent.dragOver(row, { dataTransfer })
    expect(dataTransfer.dropEffect).toBe('move')
    const leaveInside = createEvent.dragLeave(row, { dataTransfer })
    Object.defineProperty(leaveInside, 'relatedTarget', { value: link })
    fireEvent(row, leaveInside)
    expect(row).toHaveAttribute('data-drop-target', 'true')
    fireEvent.dragLeave(row, { dataTransfer, relatedTarget: null })
    expect(row).not.toHaveAttribute('data-drop-target', 'true')
    fireEvent.drop(row, { dataTransfer })

    await waitFor(() => expect(move).toHaveBeenCalledWith('doc', 'f2'))
  })

  it('moves only selected documents that are not already in the drop folder', async () => {
    const move = vi.spyOn(folderApi, 'moveFile').mockImplementation(async (id, folderId) =>
      makeFile({ id, folder_id: folderId }),
    )
    await list()
    const row = (await screen.findByRole('link', { name: /Beta/ })).closest('li')!
    const dataTransfer = {
      types: [FILE_DRAG_TYPE],
      getData: () =>
        JSON.stringify({
          files: [
            { id: 'already-there', folderId: 'f2' },
            { id: 'from-alpha', folderId: 'f1' },
            { id: 'unsorted', folderId: null },
          ],
        }),
    }
    fireEvent.drop(row, { dataTransfer })
    await waitFor(() => {
      expect(move).toHaveBeenCalledTimes(2)
      expect(move).toHaveBeenCalledWith('from-alpha', 'f2')
      expect(move).toHaveBeenCalledWith('unsorted', 'f2')
    })
  })

  it('ignores external payloads and files already in the drop target folder', async () => {
    const move = vi.spyOn(folderApi, 'moveFile')
    await list()
    const row = (await screen.findByRole('link', { name: /Alpha/ })).closest('li')!
    const external = { types: ['Files'], getData: () => '' }
    fireEvent.dragEnter(row, { dataTransfer: external })
    fireEvent.dragOver(row, { dataTransfer: external })
    fireEvent.drop(row, { dataTransfer: external })
    expect(row).not.toHaveAttribute('data-drop-target', 'true')
    const alreadyThere = {
      types: [FILE_DRAG_TYPE],
      getData: () => JSON.stringify({ id: 'doc', folderId: 'f1' }),
    }
    fireEvent.drop(row, { dataTransfer: alreadyThere })
    expect(move).not.toHaveBeenCalled()
  })

  it('shows a move error after dropping a document', async () => {
    vi.spyOn(folderApi, 'moveFile').mockRejectedValue(new TypeError('offline'))
    await list()
    const row = (await screen.findByRole('link', { name: /Beta/ })).closest('li')!
    const dataTransfer = {
      types: [FILE_DRAG_TYPE],
      getData: () => JSON.stringify({ id: 'doc', folderId: 'f1' }),
    }
    fireEvent.drop(row, { dataTransfer })
    expect(await screen.findByRole('alert')).toHaveTextContent(FOLDER_LABELS.moveFailed)
  })
})
