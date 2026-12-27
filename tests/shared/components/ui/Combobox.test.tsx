import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import Combobox, { type ComboboxSuggestion } from '@/shared/components/ui/Combobox'

describe('Combobox', () => {
  const suggestions: ComboboxSuggestion[] = [
    { value: 'gpt-5', hint: 'Fast', keywords: 'openai' },
    { value: 'claude-fable', keywords: 'anthropic' },
    { value: 'gemini' },
  ]

  const Harness = ({ initial = '', ...props }: Partial<React.ComponentProps<typeof Combobox>> & { initial?: string }) => {
    const [value, setValue] = useState(initial)
    return <Combobox label="Model" value={value} onChange={setValue} suggestions={suggestions} {...props} />
  }
  const input = () => screen.getByRole('combobox', { name: 'Model' })

  it('suggests values as you type, and narrows them, also by keywords', async () => {
    render(<Harness hint="Any model" placeholder="Pick" />)
    await userEvent.click(input())
    expect(screen.getAllByRole('option')).toHaveLength(3)
    expect(screen.getByText('Fast')).toBeInTheDocument()
    await userEvent.type(input(), 'anthro')
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['claude-fable'])
    expect(input()).toHaveAccessibleDescription('Any model')
  })

  it('can show alternatives to a saved value until typing starts', async () => {
    render(<Harness initial="gpt" browseOnFocus />)
    await userEvent.click(input())
    expect(screen.getAllByRole('option')).toHaveLength(3)
    await userEvent.keyboard('-5')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    await userEvent.tab()
    await userEvent.click(input())
    expect(screen.getAllByRole('option')).toHaveLength(3)
  })

  it('moves through the list with the arrows, wrapping, and takes the active one on Enter', async () => {
    render(<Harness />)
    await userEvent.click(input())
    await userEvent.keyboard('{ArrowDown}')
    expect(input()).toHaveAttribute('aria-activedescendant', expect.stringMatching(/-0$/))
    await userEvent.keyboard('{ArrowUp}')
    expect(input()).toHaveAttribute('aria-activedescendant', expect.stringMatching(/-2$/))
    await userEvent.keyboard('{Enter}')
    expect(input()).toHaveValue('gemini')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('opens on an arrow, and lets Enter and unknown keys pass without a choice', async () => {
    render(<Harness />)
    input().focus()
    await userEvent.keyboard('{Escape}')
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    await userEvent.keyboard('a')
    expect(input()).toHaveValue('a')
  })

  it('does not move when nothing matches', async () => {
    render(<Harness initial="zzz" />)
    await userEvent.click(input())
    await userEvent.keyboard('{ArrowDown}')
    expect(input()).toHaveAttribute('aria-expanded', 'false')
    expect(input()).not.toHaveAttribute('aria-activedescendant')
  })

  it('closes the list on Escape and says so to the dialog around it', async () => {
    const onKeyDown = vi.fn()
    render(
      <div onKeyDown={onKeyDown}>
        <Harness />
      </div>,
    )
    await userEvent.click(input())
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(onKeyDown).not.toHaveBeenCalled()
  })

  it('takes a suggestion by click, keeping focus in the field', async () => {
    render(<Harness />)
    await userEvent.click(input())
    const option = screen.getByRole('option', { name: 'gemini' })
    fireEvent.pointerMove(option)
    expect(option).toHaveAttribute('data-active', 'true')
    await userEvent.click(option)
    expect(input()).toHaveValue('gemini')
  })

  it('opens when focused, closes when left, and says so', async () => {
    const onBlur = vi.fn()
    render(<Harness onBlur={onBlur} />)
    await userEvent.tab()
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    await userEvent.tab()
    expect(onBlur).toHaveBeenCalled()
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('lists no more than the limit, can be disabled, and shows errors', async () => {
    const { rerender } = render(<Harness limit={1} />)
    await userEvent.click(input())
    expect(screen.getAllByRole('option')).toHaveLength(1)
    rerender(<Harness disabled error="Required" name="model" />)
    expect(input()).toBeDisabled()
    expect(input()).toHaveAttribute('aria-invalid', 'true')
    expect(input()).toHaveAttribute('name', 'model')
    expect(screen.getByText('Required')).toBeInTheDocument()
  })

  it('has no state to show when nothing is wrong', () => {
    render(<Harness />)
    expect(input()).not.toHaveAttribute('aria-invalid')
    expect(input()).not.toHaveAttribute('aria-describedby')
  })
})
