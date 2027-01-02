import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Select, { type SelectOption } from '@/shared/components/ui/Select'

describe('Select', () => {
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

  describe('a short list', () => {
    it('picks an option from the list', async () => {
      const onValueChange = vi.fn()
      render(
        <Select label="Quality" options={few} value="a" onValueChange={onValueChange} hint="Pick one" className="x" />,
      )
      const trigger = screen.getByRole('combobox', { name: 'Quality' })
      expect(trigger).toHaveTextContent('Alpha')
      expect(trigger).toHaveAccessibleDescription('Pick one')
      await userEvent.click(trigger)
      expect(screen.getByRole('option', { name: /Alpha/ })).toHaveTextContent('First')
      expect(screen.getByRole('option', { name: 'Gamma' })).toHaveAttribute('aria-disabled', 'true')
      await userEvent.click(screen.getByRole('option', { name: 'Beta' }))
      expect(onValueChange).toHaveBeenCalledWith('b')
    })

    it('shows a placeholder, an error, and can be disabled', () => {
      const { rerender } = render(
        <Select
          label="Quality"
          hideLabel
          options={few}
          onValueChange={vi.fn()}
          placeholder="Choose"
          error="Required"
        />,
      )
      const trigger = screen.getByRole('combobox', { name: 'Quality' })
      expect(trigger).toHaveTextContent('Choose')
      expect(trigger).toHaveAttribute('aria-invalid', 'true')
      expect(trigger).toHaveAccessibleDescription('Required')
      rerender(<Select label="Quality" options={few} onValueChange={vi.fn()} disabled />)
      expect(screen.getByRole('combobox')).toBeDisabled()
      expect(screen.getByRole('combobox')).not.toHaveAttribute('aria-invalid')
    })
  })

  describe('which list it shows', () => {
    it('opens a search field for a long list, or when asked, and picks from a short one otherwise', () => {
      const { rerender } = render(<Select label="Language" options={many} onValueChange={vi.fn()} />)
      expect(screen.getByRole('button', { name: 'Language' })).toBeInTheDocument()
      rerender(<Select label="Language" options={few} searchable onValueChange={vi.fn()} />)
      expect(screen.getByRole('button', { name: 'Language' })).toBeInTheDocument()
      rerender(
        <Select
          label="Language"
          options={few}
          remote={{
            query: '',
            onQueryChange: vi.fn(),
            loading: false,
            hasMore: false,
            onLoadMore: vi.fn(),
            onRetry: vi.fn(),
          }}
          onValueChange={vi.fn()}
        />,
      )
      expect(screen.getByRole('button', { name: 'Language' })).toBeInTheDocument()
      rerender(<Select label="Language" options={few} onValueChange={vi.fn()} />)
      expect(screen.getByRole('combobox', { name: 'Language' })).toBeInTheDocument()
    })
  })
})
