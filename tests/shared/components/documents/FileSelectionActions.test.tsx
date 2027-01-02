import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { it, expect, vi } from 'vitest'
import { renderWithRouter } from '@support/renderWithRouter'
import { makeFile } from '@support/factories'
import FileSelectionActions from '@/shared/components/documents/FileSelectionActions'
import { useDroppedPdf } from '@/shared/stores/useDroppedPdf'
import { useMoveToFolder } from '@/shared/stores/useMoveToFolder'
it('hides the toolbar without a selection', async () => {
  await renderWithRouter(<FileSelectionActions files={[]} onClear={vi.fn()} />)
  expect(screen.queryByRole('group')).toBeNull()
})
it('passes all selected files to move and translate and supports clearing', async () => {
  const files = [makeFile(), makeFile({ id: 'two' })]
  const clear = vi.fn()
  const { router } = await renderWithRouter(<FileSelectionActions files={files} onClear={clear} />)
  expect(screen.getByRole('group', { name: '2 selected' })).toBeVisible()
  await userEvent.click(screen.getByText('Clear selection'))
  expect(clear).toHaveBeenCalledOnce()
  await userEvent.click(screen.getByText('Move selected'))
  expect(useMoveToFolder.getState().files).toEqual(files)
  await userEvent.click(screen.getByText('Translate selected'))
  await waitFor(() => expect(router.state.location.pathname).toBe('/translate'))
  expect(useDroppedPdf.getState().stored).toEqual(files)
})
