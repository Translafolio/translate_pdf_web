import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import PageNavigator from '@/pages/workspace/components/PageNavigator'
import { WORKSPACE_COPY } from '@/pages/workspace/constants/workspaceCopy'

const show = (changes: Partial<Parameters<typeof PageNavigator>[0]> = {}) => {
  const props = { page: 3, pageCount: 40, onGoTo: vi.fn(), onPrevious: vi.fn(), onNext: vi.fn(), ...changes }
  render(<PageNavigator {...props} />)
  return props
}
const field = () => screen.getByRole('textbox', { name: WORKSPACE_COPY.pageInput })

describe('PageNavigator', () => {
  it('shows the page and how many there are', () => {
    show()
    expect(field()).toHaveValue('3')
    expect(screen.getByText(WORKSPACE_COPY.pageOf(40))).toBeInTheDocument()
  })

  it('goes to the previous and the next page', async () => {
    const { onPrevious, onNext } = show()
    await userEvent.click(screen.getByRole('button', { name: WORKSPACE_COPY.previousPage }))
    await userEvent.click(screen.getByRole('button', { name: WORKSPACE_COPY.nextPage }))
    expect(onPrevious).toHaveBeenCalledTimes(1)
    expect(onNext).toHaveBeenCalledTimes(1)
  })

  it('cannot go before the first or past the last page', () => {
    show({ onPrevious: null, onNext: null })
    expect(screen.getByRole('button', { name: WORKSPACE_COPY.previousPage })).toBeDisabled()
    expect(screen.getByRole('button', { name: WORKSPACE_COPY.nextPage })).toBeDisabled()
  })

  it('selects the number when it is focused, to type over it', () => {
    show()
    field().focus()
    expect((field() as HTMLInputElement).selectionStart).toBe(0)
    expect((field() as HTMLInputElement).selectionEnd).toBe(1)
  })

  it('jumps to the page that is typed, with Enter', async () => {
    const { onGoTo } = show()
    await userEvent.clear(field())
    await userEvent.type(field(), '12{Enter}')
    expect(onGoTo).toHaveBeenCalledWith(12)
    expect(field()).toHaveValue('3')
  })

  it('jumps when the field is left', async () => {
    const { onGoTo } = show()
    await userEvent.clear(field())
    await userEvent.type(field(), '7')
    await userEvent.tab()
    expect(onGoTo).toHaveBeenCalledWith(7)
  })

  it('takes only digits, at most five', async () => {
    show()
    await userEvent.clear(field())
    await userEvent.type(field(), 'a1b2-3.4 5678')
    expect(field()).toHaveValue('12345')
  })

  it.each(['0', '41', ''])('does not jump to %j, and shows the page again', async (typed) => {
    const { onGoTo } = show()
    await userEvent.clear(field())
    if (typed) await userEvent.type(field(), typed)
    fireEvent.submit(field().closest('form') as HTMLFormElement)
    expect(onGoTo).not.toHaveBeenCalled()
    expect(field()).toHaveValue('3')
  })

  it('jumps to the first and last pages', async () => {
    const { onGoTo } = show()
    await userEvent.clear(field())
    await userEvent.type(field(), '1{Enter}')
    await userEvent.clear(field())
    await userEvent.type(field(), '40{Enter}')
    expect(onGoTo).toHaveBeenNthCalledWith(1, 1)
    expect(onGoTo).toHaveBeenNthCalledWith(2, 40)
  })

  it('follows the page when it changes elsewhere', () => {
    const props = { page: 3, pageCount: 40, onGoTo: vi.fn(), onPrevious: vi.fn(), onNext: vi.fn() }
    const { rerender } = render(<PageNavigator {...props} />)
    rerender(<PageNavigator {...props} page={9} />)
    expect(field()).toHaveValue('9')
  })
})
