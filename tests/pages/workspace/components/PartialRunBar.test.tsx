import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import PartialRunBar from '@/pages/workspace/components/PartialRunBar'
import { WORKSPACE_COPY } from '@/pages/workspace/constants/workspaceCopy'

const show = (showAll = false) => {
  const onShowAllChange = vi.fn()
  render(<PartialRunBar translated={[1, 2, 3, 7]} pageCount={10} showAll={showAll} onShowAllChange={onShowAllChange} />)
  return onShowAllChange
}

describe('PartialRunBar', () => {
  it('says how many pages were translated, and which', () => {
    show()
    expect(screen.getByText(WORKSPACE_COPY.translatedCount(4, 10))).toBeInTheDocument()
    expect(screen.getByText(/1–3, 7/)).toBeInTheDocument()
  })

  it('offers to show the pages that were not translated', async () => {
    const onChange = show()
    const toggle = screen.getByRole('switch', { name: WORKSPACE_COPY.showUntranslated })
    expect(toggle).not.toBeChecked()
    await userEvent.click(toggle)
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('shows that they are shown, and hides them again', async () => {
    const onChange = show(true)
    const toggle = screen.getByRole('switch', { name: WORKSPACE_COPY.showUntranslated })
    expect(toggle).toBeChecked()
    await userEvent.click(toggle)
    expect(onChange).toHaveBeenCalledWith(false)
  })
})
