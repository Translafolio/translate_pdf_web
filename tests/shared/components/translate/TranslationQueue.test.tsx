import { render, screen, fireEvent } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import TranslationQueue from '@/shared/components/translate/TranslationQueue'
import { translateFormDefaults } from '@/shared/utils/translateOptions'
it('moves and removes the selected PDF, even with repeated names', () => {
  const items = [1, 2].map((key) => ({
    key,
    stored: null,
    values: translateFormDefaults({}, new File([], 'same.pdf')),
  }))
  const change = vi.fn()
  render(<TranslationQueue items={items} index={1} onChange={change} onApply={vi.fn()} />)
  fireEvent.click(screen.getByLabelText('Move earlier'))
  expect(change).toHaveBeenCalledWith([items[1], items[0]], 0)
  fireEvent.click(screen.getByLabelText('Remove from queue'))
  expect(change).toHaveBeenCalledWith([items[0]], 0)
})
