import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeFile } from '@support/factories'
import { apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'
import { DELETE_LABELS } from '@/shared/constants/documentLabels'
import { useDroppedPdf } from '@/shared/stores/useDroppedPdf'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'
import DeleteFileDialog from '@/shared/components/documents/DeleteFileDialog'

let inView = false

let thumbnail: { data: string | undefined; isFetching: boolean } = { data: undefined, isFetching: false }

vi.mock('@/shared/hooks/useInView', () => ({ useInView: () => inView }))

vi.mock('@/shared/hooks/useThumbnail', () => ({ useThumbnail: () => thumbnail }))

beforeEach(() => {
  inView = false
  thumbnail = { data: undefined, isFetching: false }
  useMoveToFolder.getState().close()
  useDroppedPdf.setState({ file: null })
})

describe('DeleteFileDialog', () => {
  const dialog = (props: Partial<React.ComponentProps<typeof DeleteFileDialog>> = {}) => {
    const { wrapper: Wrapper } = createQueryWrapper()
    return render(<DeleteFileDialog file={makeFile()} onClose={vi.fn()} {...props} />, { wrapper: Wrapper })
  }

  it('stays closed without a file, and says what will be removed', () => {
    const { unmount } = dialog({ file: null })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    unmount()
    dialog()
    expect(screen.getByRole('dialog', { name: DELETE_LABELS.title })).toHaveAccessibleDescription(DELETE_LABELS.description('book.pdf'))
  })

  it('keeps the file, or closes when escaped', async () => {
    const onClose = vi.fn()
    dialog({ onClose })
    await userEvent.click(screen.getByRole('button', { name: DELETE_LABELS.cancel }))
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('deletes the file and says so', async () => {
    const remove = spyApi('DELETE').mockReturnValue(apiOk(undefined))
    const onClose = vi.fn()
    const onDeleted = vi.fn()
    dialog({ onClose, onDeleted })
    await userEvent.click(screen.getByRole('button', { name: DELETE_LABELS.confirm }))
    await waitFor(() => expect(onDeleted).toHaveBeenCalled())
    expect(remove).toHaveBeenCalledWith('/files/{file_id}', expect.anything())
    expect(onClose).toHaveBeenCalled()
  })

  it('deletes without anyone asking to hear of it', async () => {
    spyApi('DELETE').mockReturnValue(apiOk(undefined))
    const onClose = vi.fn()
    dialog({ onClose })
    await userEvent.click(screen.getByRole('button', { name: DELETE_LABELS.confirm }))
    await waitFor(() => expect(onClose).toHaveBeenCalled())
  })

  it('says why deleting failed, and stays open', async () => {
    spyApi('DELETE').mockRejectedValue(new TypeError('offline'))
    const onClose = vi.fn()
    dialog({ onClose })
    await userEvent.click(screen.getByRole('button', { name: DELETE_LABELS.confirm }))
    expect(await screen.findByRole('alert')).toHaveTextContent(DELETE_LABELS.failed)
    expect(onClose).not.toHaveBeenCalled()
  })
})
