import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import SearchSelect from '@/shared/components/ui/SearchSelect'
import type { SelectOption } from '@/shared/components/ui/Select'

const few: SelectOption[] = [
  { value: 'a', label: 'Alpha', description: 'First' },
  { value: 'b', label: 'Beta' },
  { value: 'c', label: 'Gamma', disabled: true },
]
const many: SelectOption[] = Array.from({ length: 12 }, (_, index) => ({
  value: `v${index}`,
  label: `Language ${index}`,
  description: index === 0 ? 'Default' : undefined,
}))

describe('SearchSelect', () => {
  const open = async (props: Partial<React.ComponentProps<typeof SearchSelect>> = {}) => {
    const onValueChange = vi.fn()
    render(<SearchSelect label="Language" options={many} value="v1" onValueChange={onValueChange} {...props} />)
    await userEvent.click(screen.getByRole('button', { name: 'Language' }))
    return { onValueChange, search: screen.getByRole('combobox', { name: 'Search language' }) }
  }

  it('uses server results unchanged, reports loading and errors, and exposes cursor loading', async () => {
    const remote = {
      query: 'not-in-label',
      onQueryChange: vi.fn(),
      loading: true,
      hasMore: true,
      onLoadMore: vi.fn(),
      onRetry: vi.fn(),
    }
    const props = {
      label: 'Files',
      options: few,
      value: 'elsewhere',
      selectedOption: { value: 'elsewhere', label: 'Chosen.pdf' },
      onValueChange: vi.fn(),
      remote,
    }
    const view = render(<SearchSelect {...props} />)
    expect(screen.getByRole('button', { name: 'Files' })).toHaveTextContent('Chosen.pdf')
    await userEvent.click(screen.getByRole('button', { name: 'Files' }))
    expect(remote.onQueryChange).toHaveBeenCalledWith('')
    expect(screen.getAllByRole('option')).toHaveLength(3)
    expect(screen.getByRole('status')).toHaveTextContent('Loading')
    expect(screen.getByRole('button', { name: 'Load more' })).toBeDisabled()
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'new search' } })
    expect(remote.onQueryChange).toHaveBeenCalledWith('new search')
    view.rerender(<SearchSelect {...props} remote={{ ...remote, loading: false }} />)
    await userEvent.click(screen.getByRole('button', { name: 'Load more' }))
    expect(remote.onLoadMore).toHaveBeenCalledOnce()
    view.rerender(
      <SearchSelect {...props} options={[]} remote={{ ...remote, loading: false, error: 'Search unavailable' }} />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Search unavailable')
    expect(screen.queryByText('No matches')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(remote.onRetry).toHaveBeenCalledOnce()
    view.rerender(<SearchSelect {...props} options={[]} remote={{ ...remote, loading: true }} />)
    expect(screen.queryByText('No matches')).not.toBeInTheDocument()
    view.rerender(<SearchSelect {...props} options={[]} remote={{ ...remote, loading: false, hasMore: false }} />)
    expect(screen.getByText('No matches')).toBeInTheDocument()
  })

  it('opens with a search field and the chosen one active', async () => {
    const { search } = await open()
    expect(screen.getAllByRole('option')).toHaveLength(12)
    expect(screen.getByRole('option', { name: 'Language 1' })).toHaveAttribute('aria-selected', 'true')
    expect(search).toHaveAttribute('aria-activedescendant', expect.stringContaining('v1'))
    expect(screen.getByRole('option', { name: /Language 0/ })).toHaveTextContent('Default')
  })

  it('narrows the list as you type, and says when nothing matches', async () => {
    const { search } = await open()
    await userEvent.type(search, 'language 11')
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Language 11'])
    await userEvent.clear(search)
    await userEvent.type(search, 'zzz')
    expect(screen.queryByRole('option')).not.toBeInTheDocument()
    expect(screen.getByText('No matches')).toBeInTheDocument()
    expect(search).not.toHaveAttribute('aria-activedescendant')
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(screen.getByText('No matches')).toBeInTheDocument()
  })

  it('moves with the arrows, wrapping, and in pages', async () => {
    const { search, onValueChange } = await open({ value: undefined })
    expect(search).toHaveAttribute('aria-activedescendant', expect.stringContaining('v0'))
    await userEvent.keyboard('{ArrowUp}')
    expect(search).toHaveAttribute('aria-activedescendant', expect.stringContaining('v11'))
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(search).toHaveAttribute('aria-activedescendant', expect.stringContaining('v1'))
    await userEvent.keyboard('{PageDown}')
    expect(search).toHaveAttribute('aria-activedescendant', expect.stringContaining('v9'))
    await userEvent.keyboard('{PageDown}')
    expect(search).toHaveAttribute('aria-activedescendant', expect.stringContaining('v11'))
    await userEvent.keyboard('{PageUp}{PageUp}{PageUp}')
    expect(search).toHaveAttribute('aria-activedescendant', expect.stringContaining('v0'))
    await userEvent.keyboard('{Enter}')
    expect(onValueChange).toHaveBeenCalledWith('v0')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('ignores other keys, and closes on Escape', async () => {
    const { onValueChange } = await open()
    await userEvent.keyboard('{Home}')
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('picks an option by click, but not a disabled one', async () => {
    const options = many.map((option) => (option.value === 'v3' ? { ...option, disabled: true } : option))
    const { onValueChange } = await open({ options })
    const disabled = screen.getByRole('option', { name: 'Language 3' })
    expect(disabled).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(disabled)
    expect(onValueChange).not.toHaveBeenCalled()
    const option = screen.getByRole('option', { name: 'Language 5' })
    fireEvent.pointerMove(option)
    expect(option).toHaveAttribute('data-active', 'true')
    await userEvent.click(option)
    expect(onValueChange).toHaveBeenCalledWith('v5')
  })

  it('starts the search over each time it opens', async () => {
    const { search } = await open()
    await userEvent.type(search, 'zzz')
    await userEvent.keyboard('{Escape}')
    await userEvent.click(screen.getByRole('button', { name: 'Language' }))
    expect(screen.getByRole('combobox', { name: 'Search language' })).toHaveValue('')
  })

  it('opens a short list with a search field when asked, with a placeholder, hint and error', async () => {
    render(
      <SearchSelect
        label="Language"
        options={few}
        onValueChange={vi.fn()}
        placeholder="Choose"
        hint="Any"
        error="Required"
        hideLabel
        disabled={false}
        className="x"
      />,
    )
    const trigger = screen.getByRole('button', { name: 'Language' })
    expect(trigger).toHaveTextContent('Choose')
    expect(trigger).toHaveAttribute('data-placeholder')
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).toHaveAccessibleDescription('Any Required')
    await userEvent.click(trigger)
    expect(within(screen.getByRole('listbox')).getAllByRole('option')).toHaveLength(3)
  })

  it('can be disabled', () => {
    render(<SearchSelect label="Language" options={few} value="a" onValueChange={vi.fn()} disabled />)
    const trigger = screen.getByRole('button', { name: 'Language' })
    expect(trigger).toBeDisabled()
    expect(trigger).not.toHaveAttribute('data-placeholder')
    expect(trigger).not.toHaveAttribute('aria-invalid')
    expect(trigger).not.toHaveAttribute('aria-describedby')
  })
})
