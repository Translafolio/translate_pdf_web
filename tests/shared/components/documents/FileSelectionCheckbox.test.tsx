import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { it, expect, vi } from 'vitest'
import { makeFile } from '@support/factories'
import FileSelectionCheckbox from '@/shared/components/documents/FileSelectionCheckbox'
it('labels the checkbox by file and supports space', async () => {
  const change = vi.fn()
  render(<FileSelectionCheckbox file={makeFile()} checked={false} onChange={change} />)
  screen.getByRole('checkbox', { name: 'Select book.pdf' }).focus()
  await userEvent.keyboard(' ')
  expect(change).toHaveBeenCalledWith(true)
})
