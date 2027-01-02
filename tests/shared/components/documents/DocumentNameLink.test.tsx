import { fireEvent, screen } from '@testing-library/react'
import { it, expect, vi } from 'vitest'
import { renderWithRouter } from '@support/renderWithRouter'
import { makeFile } from '@support/factories'
import DocumentNameLink from '@/shared/components/documents/DocumentNameLink'
import { FILE_DRAG_TYPE } from '@/shared/utils/files/fileDrag'
it('makes the document link a draggable folder-move source', async () => {
  const file = makeFile({ folder_id: null })
  await renderWithRouter(<DocumentNameLink file={file} />)
  const setData = vi.fn()
  fireEvent.dragStart(screen.getByRole('link', { name: file.name }), { dataTransfer: { setData } })
  expect(setData).toHaveBeenCalledWith(FILE_DRAG_TYPE, JSON.stringify({ id: file.id, folderId: null }))
})
