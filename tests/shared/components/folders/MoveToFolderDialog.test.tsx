import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import { makeFile } from '@support/factories'
import { renderWithRouter } from '@support/renderWithRouter'
import { FOLDER_LABELS } from '@/shared/constants/folderLabels'
import type { Folder } from '@/shared/models/api'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'
import * as folderApi from '@/shared/utils/api/folders'
import MoveToFolderDialog from '@/shared/components/folders/MoveToFolderDialog'

const folder = (id: string, name: string, count = 0) => ({ id, name, file_count: count }) as Folder

const alpha = folder('f1', 'Alpha', 2)

const beta = folder('f2', 'Beta', 1)

let listFolders: MockInstance<typeof folderApi.listFolders>

beforeEach(() => {
  listFolders = vi.spyOn(folderApi, 'listFolders').mockResolvedValue([alpha, beta])
  useMoveToFolder.getState().close()
})

describe('MoveToFolderDialog', () => {
  const open = async (file = makeFile({ folder_id: 'f1' })) => {
    const view = await renderWithRouter(<MoveToFolderDialog />)
    act(() => useMoveToFolder.getState().show(file))
    return view
  }
  const openMany = async (files: ReturnType<typeof makeFile>[]) => {
    const view = await renderWithRouter(<MoveToFolderDialog />)
    act(() => useMoveToFolder.getState().showMany(files))
    return view
  }
  const folderSelect = () => screen.getByRole('combobox', { name: FOLDER_LABELS.moveLabel })
  const pick = async (name: string) => {
    await userEvent.click(folderSelect())
    await userEvent.click(await screen.findByRole('option', { name }))
  }

  it('stays closed until a document is chosen', async () => {
    await renderWithRouter(<MoveToFolderDialog />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(listFolders).not.toHaveBeenCalled()
  })

  it('starts with the folder the document is in, and closes without moving when it is kept', async () => {
    const move = vi.spyOn(folderApi, 'moveFile')
    await open()
    await waitFor(() => expect(folderSelect()).toHaveTextContent('Alpha'))
    expect(screen.getByRole('dialog', { name: FOLDER_LABELS.moveTitle })).toHaveAccessibleDescription(
      FOLDER_LABELS.moveText('book.pdf'),
    )
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.move }))
    expect(move).not.toHaveBeenCalled()
    expect(useMoveToFolder.getState().file).toBeNull()
  })

  it('starts with no folder for a document in none', async () => {
    await open(makeFile({ folder_id: null }))
    await waitFor(() => expect(folderSelect()).toHaveTextContent(FOLDER_LABELS.noFolder))
  })

  it('moves the document to the chosen folder', async () => {
    const move = vi.spyOn(folderApi, 'moveFile').mockResolvedValue(makeFile({ folder_id: 'f2' }))
    await open()
    await waitFor(() => expect(folderSelect()).toHaveTextContent('Alpha'))
    await pick('Beta')
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.move }))
    await waitFor(() => expect(useMoveToFolder.getState().file).toBeNull())
    expect(move).toHaveBeenCalledWith('file-1', 'f2')
  })

  it('moves the document out of folders', async () => {
    const move = vi.spyOn(folderApi, 'moveFile').mockResolvedValue(makeFile({ folder_id: null }))
    await open()
    await waitFor(() => expect(folderSelect()).toHaveTextContent('Alpha'))
    await pick(FOLDER_LABELS.noFolder)
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.move }))
    await waitFor(() => expect(move).toHaveBeenLastCalledWith('file-1', null))
  })

  it('says why moving failed, and forgets it once another folder is chosen', async () => {
    vi.spyOn(folderApi, 'moveFile').mockRejectedValue(new TypeError('offline'))
    await open()
    await waitFor(() => expect(folderSelect()).toHaveTextContent('Alpha'))
    await pick('Beta')
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.move }))
    expect(await screen.findByRole('alert')).toHaveTextContent(FOLDER_LABELS.moveFailed)
    await pick('Alpha')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('falls back to no folder when the chosen one is gone, and ignores a submit while not loaded', async () => {
    const move = vi.spyOn(folderApi, 'moveFile').mockResolvedValue(makeFile())
    listFolders.mockReturnValue(new Promise(() => undefined))
    await open()
    expect(screen.getByRole('button', { name: FOLDER_LABELS.move })).toBeDisabled()
    fireEvent.submit(document.getElementById('move-to-folder') as HTMLFormElement)
    expect(move).not.toHaveBeenCalled()
  })

  it('says it could not load the folders, and tries again', async () => {
    listFolders.mockRejectedValueOnce(new TypeError('offline'))
    await open()
    expect(await screen.findByRole('alert')).toHaveTextContent(FOLDER_LABELS.loadFailed)
    await userEvent.click(within(screen.getByRole('alert')).getByRole('button', { name: FOLDER_LABELS.retry }))
    await waitFor(() => expect(folderSelect()).toHaveTextContent('Alpha'))
  })

  it('makes a folder on the way, and chooses it', async () => {
    vi.spyOn(folderApi, 'createFolder').mockResolvedValue(folder('f3', 'Gamma'))
    const move = vi.spyOn(folderApi, 'moveFile').mockResolvedValue(makeFile())
    listFolders.mockResolvedValueOnce([alpha, beta]).mockResolvedValue([alpha, beta, folder('f3', 'Gamma')])
    await open()
    await waitFor(() => expect(folderSelect()).toHaveTextContent('Alpha'))
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.newFolder }))
    await userEvent.type(screen.getByRole('textbox', { name: FOLDER_LABELS.name }), 'Gamma{Enter}')
    await waitFor(() => expect(screen.getByRole('dialog', { name: FOLDER_LABELS.moveTitle })).toBeInTheDocument())
    await waitFor(() => expect(folderSelect()).toHaveTextContent('Gamma'))
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.move }))
    await waitFor(() => expect(move).toHaveBeenCalledWith('file-1', 'f3'))
  })

  it('cancels, and closes when escaped', async () => {
    await open()
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.cancel }))
    expect(useMoveToFolder.getState().file).toBeNull()
    await open()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(useMoveToFolder.getState().file).toBeNull())
  })

  it('moves a mixed batch only after a target is selected and skips files already there', async () => {
    const move = vi
      .spyOn(folderApi, 'moveFile')
      .mockImplementation(async (id, folderId) => makeFile({ id, folder_id: folderId }))
    const files = [makeFile({ id: 'one', folder_id: 'f1' }), makeFile({ id: 'two', folder_id: 'f2' })]
    await openMany(files)
    await waitFor(() => expect(folderSelect()).toBeEnabled())
    expect(screen.getByRole('button', { name: FOLDER_LABELS.move })).toBeDisabled()
    fireEvent.submit(document.getElementById('move-to-folder') as HTMLFormElement)
    expect(move).not.toHaveBeenCalled()
    await pick('Beta')
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.move }))
    await waitFor(() => expect(useMoveToFolder.getState().files).toEqual([]))
    expect(move).toHaveBeenCalledTimes(1)
    expect(move).toHaveBeenCalledWith('one', 'f2')
  })

  it('closes a same-folder batch without sending redundant moves', async () => {
    const move = vi.spyOn(folderApi, 'moveFile')
    await openMany([makeFile({ id: 'one', folder_id: 'f1' }), makeFile({ id: 'two', folder_id: 'f1' })])
    await waitFor(() => expect(folderSelect()).toHaveTextContent('Alpha'))
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.move }))
    await waitFor(() => expect(useMoveToFolder.getState().files).toEqual([]))
    expect(move).not.toHaveBeenCalled()
  })

  it('keeps a failed batch open so the remaining move can be retried', async () => {
    const move = vi
      .spyOn(folderApi, 'moveFile')
      .mockRejectedValueOnce(new TypeError('offline'))
      .mockImplementation(async (id, folderId) => makeFile({ id, folder_id: folderId }))
    await openMany([makeFile({ id: 'one', folder_id: 'f1' }), makeFile({ id: 'two', folder_id: 'f2' })])
    await waitFor(() => expect(folderSelect()).toBeEnabled())
    await pick('Beta')
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.move }))
    expect(await screen.findByRole('alert')).toHaveTextContent(FOLDER_LABELS.moveFailed)
    expect(useMoveToFolder.getState().files).toHaveLength(2)
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.move }))
    await waitFor(() => expect(useMoveToFolder.getState().files).toEqual([]))
    expect(move).toHaveBeenCalledTimes(2)
    expect(move.mock.calls.map(([id]) => id)).toEqual(['one', 'one'])
  })
})
