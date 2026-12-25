import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryWrapper } from '@support/queryWrapper'
import { FOLDER_LABELS } from '@/shared/constants/folderLabels'
import type { Folder } from '@/shared/models/api'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'
import * as folderApi from '@/shared/utils/api/folders'
import DeleteFolderDialog from '@/shared/components/folders/DeleteFolderDialog'

const folder = (id: string, name: string, count = 0) => ({ id, name, file_count: count }) as Folder

const alpha = folder('f1', 'Alpha', 2)

const beta = folder('f2', 'Beta', 1)

beforeEach(() => {
  vi.spyOn(folderApi, 'listFolders').mockResolvedValue([alpha, beta])
  useMoveToFolder.getState().close()
})

describe('DeleteFolderDialog', () => {
  const dialog = (props: Partial<React.ComponentProps<typeof DeleteFolderDialog>> = {}) => {
    const { wrapper: Wrapper } = createQueryWrapper()
    return render(<DeleteFolderDialog folder={alpha} onClose={vi.fn()} {...props} />, { wrapper: Wrapper })
  }

  it('stays closed without a folder', () => {
    dialog({ folder: null })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('says what happens to the documents, and cancels', async () => {
    const onClose = vi.fn()
    dialog({ onClose })
    expect(screen.getByRole('dialog', { name: FOLDER_LABELS.deleteTitle })).toHaveAccessibleDescription(FOLDER_LABELS.deleteText('Alpha', 2))
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.cancel }))
    expect(onClose).toHaveBeenCalled()
  })

  it('closes when escaped', async () => {
    const onClose = vi.fn()
    dialog({ onClose })
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
  })

  it('deletes the folder, closes, and says which was deleted', async () => {
    const remove = vi.spyOn(folderApi, 'deleteFolder').mockResolvedValue(undefined)
    const onClose = vi.fn()
    const onDeleted = vi.fn()
    dialog({ onClose, onDeleted })
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.deleteConfirm }))
    await waitFor(() => expect(onDeleted).toHaveBeenCalledWith(alpha))
    expect(remove).toHaveBeenCalledWith('f1')
    expect(onClose).toHaveBeenCalled()
  })

  it('deletes without anyone asking to hear of it', async () => {
    vi.spyOn(folderApi, 'deleteFolder').mockResolvedValue(undefined)
    const onClose = vi.fn()
    dialog({ onClose })
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.deleteConfirm }))
    await waitFor(() => expect(onClose).toHaveBeenCalled())
  })

  it('says why deleting failed, and stays open', async () => {
    vi.spyOn(folderApi, 'deleteFolder').mockRejectedValue(new TypeError('offline'))
    const onClose = vi.fn()
    dialog({ onClose })
    await userEvent.click(screen.getByRole('button', { name: FOLDER_LABELS.deleteConfirm }))
    expect(await screen.findByRole('alert')).toHaveTextContent(FOLDER_LABELS.deleteFailed)
    expect(onClose).not.toHaveBeenCalled()
  })
})
