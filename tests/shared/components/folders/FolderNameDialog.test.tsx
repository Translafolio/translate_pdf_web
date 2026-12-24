import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryWrapper } from '@support/queryWrapper'
import { FOLDER_LABELS } from '@/shared/constants/folderLabels'
import { PROBLEM_MESSAGES } from '@/shared/constants/problemMessages'
import type { Folder, Problem } from '@/shared/models/api'
import { FOLDER_NAME_MAX_LENGTH } from '@/shared/models/folders'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'
import { ApiError } from '@/shared/utils/api/ApiError'
import * as folderApi from '@/shared/utils/api/folders'
import FolderNameDialog from '@/shared/components/folders/FolderNameDialog'

const folder = (id: string, name: string, count = 0) => ({ id, name, file_count: count }) as Folder

const problem = (code: string, status = 400) => new ApiError(status, { code, status, title: 'x' } as Problem, null)

const alpha = folder('f1', 'Alpha', 2)

const beta = folder('f2', 'Beta', 1)

beforeEach(() => {
  vi.spyOn(folderApi, 'listFolders').mockResolvedValue([alpha, beta])
  useMoveToFolder.getState().close()
})

describe('FolderNameDialog', () => {
  const dialog = (props: Partial<React.ComponentProps<typeof FolderNameDialog>> = {}) => {
    const { wrapper: Wrapper } = createQueryWrapper()
    return render(<FolderNameDialog open folder={null} onClose={vi.fn()} {...props} />, { wrapper: Wrapper })
  }
  const nameField = () => screen.getByRole('textbox', { name: FOLDER_LABELS.name })

  it('stays closed until it is opened', () => {
    dialog({ open: false })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('creates a folder with the trimmed name, and says which', async () => {
    const create = vi.spyOn(folderApi, 'createFolder').mockResolvedValue(folder('f3', 'Gamma'))
    const onClose = vi.fn()
    const onCreated = vi.fn()
    dialog({ onClose, onCreated })
    await userEvent.type(nameField(), '  Gamma  ')
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.create }))
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith(folder('f3', 'Gamma')))
    expect(create).toHaveBeenCalledWith('Gamma')
    expect(onClose).toHaveBeenCalled()
  })

  it('creates a folder without anyone asking to hear of it', async () => {
    vi.spyOn(folderApi, 'createFolder').mockResolvedValue(folder('f3', 'Gamma'))
    const onClose = vi.fn()
    dialog({ onClose })
    await userEvent.type(nameField(), 'Gamma{Enter}')
    await waitFor(() => expect(onClose).toHaveBeenCalled())
  })

  it('renames a folder, starting from its name', async () => {
    const rename = vi.spyOn(folderApi, 'renameFolder').mockResolvedValue(folder('f1', 'Alpha 2'))
    const onClose = vi.fn()
    const onCreated = vi.fn()
    dialog({ folder: alpha, onClose, onCreated })
    expect(screen.getByRole('dialog', { name: FOLDER_LABELS.renameTitle })).toBeInTheDocument()
    expect(nameField()).toHaveValue('Alpha')
    await userEvent.type(nameField(), ' 2')
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.save }))
    await waitFor(() => expect(onClose).toHaveBeenCalled())
    expect(rename).toHaveBeenCalledWith('f1', 'Alpha 2')
    expect(onCreated).not.toHaveBeenCalled()
  })

  it('asks for a name, and for a shorter one, and forgets the complaint once fixed', async () => {
    const create = vi.spyOn(folderApi, 'createFolder')
    dialog()
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.create }))
    expect(screen.getByText(FOLDER_LABELS.nameRequired)).toBeInTheDocument()
    expect(nameField()).toHaveFocus()
    await userEvent.type(nameField(), `${'x'.repeat(FOLDER_NAME_MAX_LENGTH + 1)}{Enter}`)
    expect(screen.getByText(FOLDER_LABELS.nameTooLong(FOLDER_NAME_MAX_LENGTH))).toBeInTheDocument()
    await userEvent.type(nameField(), '{Backspace}')
    expect(screen.queryByText(FOLDER_LABELS.nameTooLong(FOLDER_NAME_MAX_LENGTH))).not.toBeInTheDocument()
    expect(create).not.toHaveBeenCalled()
  })

  it('shows what the API found wrong with the name next to the field', async () => {
    const create = vi.spyOn(folderApi, 'createFolder').mockRejectedValueOnce(problem('folder_name_taken', 409))
    dialog()
    await userEvent.type(nameField(), 'Alpha{Enter}')
    expect(await screen.findByText(PROBLEM_MESSAGES.folder_name_taken)).toBeInTheDocument()
    expect(nameField()).toHaveFocus()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    create.mockRejectedValueOnce(problem('invalid_request'))
    await userEvent.type(nameField(), 'x{Enter}')
    expect(await screen.findByText(FOLDER_LABELS.nameInvalid)).toBeInTheDocument()
  })

  it('says why saving failed otherwise, and clears it on the next edit', async () => {
    vi.spyOn(folderApi, 'createFolder').mockRejectedValueOnce(problem('internal_error', 500))
    dialog()
    await userEvent.type(nameField(), 'Alpha{Enter}')
    expect(await screen.findByRole('alert')).toHaveTextContent(FOLDER_LABELS.createFailed)
    await userEvent.type(nameField(), 'x')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('says a rename failed, and does not take edits while saving', async () => {
    let finish!: () => void
    vi.spyOn(folderApi, 'renameFolder').mockImplementationOnce(() => new Promise((_resolve, reject) => { finish = () => reject(new TypeError('offline')) }))
    dialog({ folder: alpha })
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.save }))
    expect(nameField()).toHaveAttribute('readonly')
    fireEvent.submit(nameField().closest('form') as HTMLFormElement)
    act(() => finish())
    expect(await screen.findByRole('alert')).toHaveTextContent(FOLDER_LABELS.renameFailed)
  })

  it('cancels and closes when escaped', async () => {
    const onClose = vi.fn()
    dialog({ onClose })
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.cancel }))
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(2)
  })
})
