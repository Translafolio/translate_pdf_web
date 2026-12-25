import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithRouter } from '@support/renderWithRouter'
import { FOLDER_LABELS } from '@/shared/constants/folderLabels'
import type { Folder } from '@/shared/models/api'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'
import * as folderApi from '@/shared/utils/api/folders'
import FolderGroup from '@/shared/components/folders/FolderGroup'

const folder = (id: string, name: string, count = 0) => ({ id, name, file_count: count }) as Folder

const alpha = folder('f1', 'Alpha', 2)

const beta = folder('f2', 'Beta', 1)

beforeEach(() => {
  vi.spyOn(folderApi, 'listFolders').mockResolvedValue([alpha, beta])
  useMoveToFolder.getState().close()
})

describe('FolderGroup', () => {
  it('creates a folder and opens it', async () => {
    vi.spyOn(folderApi, 'createFolder').mockResolvedValue(folder('f3', 'Gamma'))
    const onNavigate = vi.fn()
    const { router } = await renderWithRouter(<FolderGroup onNavigate={onNavigate} />)
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.newFolder }))
    await userEvent.type(screen.getByRole('textbox', { name: FOLDER_LABELS.name }), 'Gamma{Enter}')
    await waitFor(() => expect(router.state.location.search).toEqual({ folder: 'f3' }))
    expect(onNavigate).toHaveBeenCalled()
  })

  it('renames a folder from its menu', async () => {
    vi.spyOn(folderApi, 'renameFolder').mockResolvedValue(folder('f1', 'Alpha 2'))
    await renderWithRouter(<FolderGroup />)
    await userEvent.click(await screen.findByRole('button', { name: FOLDER_LABELS.actionsFor('Alpha') }))
    await userEvent.click(screen.getByRole('menuitem', { name: FOLDER_LABELS.rename }))
    expect(screen.getByRole('textbox', { name: FOLDER_LABELS.name })).toHaveValue('Alpha')
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.cancel }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('goes back to all documents when the folder that is open is deleted', async () => {
    vi.spyOn(folderApi, 'deleteFolder').mockResolvedValue(undefined)
    const { router } = await renderWithRouter(<FolderGroup />, '/documents?folder=f1')
    await userEvent.click(await screen.findByRole('button', { name: FOLDER_LABELS.actionsFor('Alpha') }))
    await userEvent.click(screen.getByRole('menuitem', { name: FOLDER_LABELS.delete }))
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.deleteConfirm }))
    await waitFor(() => expect(router.state.location.search).toEqual({}))
  })

  it('stays where it is when another folder is deleted', async () => {
    vi.spyOn(folderApi, 'deleteFolder').mockResolvedValue(undefined)
    const { router } = await renderWithRouter(<FolderGroup />, '/documents?folder=f2')
    await userEvent.click(await screen.findByRole('button', { name: FOLDER_LABELS.actionsFor('Alpha') }))
    await userEvent.click(screen.getByRole('menuitem', { name: FOLDER_LABELS.delete }))
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.deleteConfirm }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(router.state.location.search).toEqual({ folder: 'f2' })
  })
})
